import express from "express";
import { logger } from "@repo/logger";
import cors from "cors";

import * as trpcExpress from "@trpc/server/adapters/express";
import { generateOpenApiDocument, createOpenApiExpressMiddleware } from "trpc-to-openapi";
import { apiReference } from "@scalar/express-api-reference";

// Reloaded serverRouter with updated form public templates schema
import { serverRouter, createContext } from "@repo/trpc/server";

import { env } from "./env";
import { zenAuthRouter } from "./zenauth";
import { submitFormRateLimit, supportRateLimit } from "./rate-limit";
import { notifyServerError } from "@repo/services/clients/discord";
import { isAppError } from "@repo/services/errors";
import FormService from "@repo/services/forms";
import cookieParser from "cookie-parser";

export const app = express();
app.set("trust proxy", 1);
const openApiDocument = generateOpenApiDocument(serverRouter, {
  title: " OpenAPI",
  version: "1.0.0",
  baseUrl: env.BASE_URL.concat("/api"),
});

// Allowed origins for CORS (From apps/api/.env FRONTEND_URL & production domains)
const allowedOrigins = [
  env.FRONTEND_URL,
  "https://kenilpatel.in",
  "https://replyform.kenilpatel.in",
  "https://chaiform.kenilpatel.in",
  "http://localhost:3000",
  "http://localhost:3001",
]
  .filter(Boolean)
  .map((o) => o.replace(/\/+$/, ""));

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, or server-to-server)
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    // Unknown origins must NOT receive credentialed CORS access
    return callback(null, false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "x-trpc-source",
    "trpc-accept",
    "Accept",
    "Origin",
    "X-Requested-With",
  ],
  optionsSuccessStatus: 204,
};

// Public, read-only form schema for developers (any website or app may call it).
// Registered BEFORE the credentialed CORS policy below on purpose.
const publicFormService = new FormService();
const ERROR_STATUS: Record<string, number> = {
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
};
app.options("/forms/:id/schema", cors({ origin: "*" }));
app.get("/forms/:id/schema", cors({ origin: "*" }), async (req, res) => {
  try {
    const schema = await publicFormService.getPublicFormSchema(String(req.params.id));
    res.setHeader("Cache-Control", "public, max-age=30");
    return res.json(schema);
  } catch (err) {
    if (isAppError(err)) {
      return res
        .status(ERROR_STATUS[err.code] ?? 400)
        .json({ error: { message: err.message, code: err.code } });
    }
    logger.error("Failed to build public form schema:", err);
    return res
      .status(500)
      .json({ error: { message: "Unexpected server error", code: "INTERNAL_SERVER_ERROR" } });
  }
});

app.use(cors(corsOptions));

app.use(cookieParser());

app.use(express.json({ limit: "1mb" }));

// Anti-spam: limit public form submissions per IP
app.use(submitFormRateLimit);
// Anti-abuse: limit issue reports per IP so nobody can flood your Discord
app.use(supportRateLimit);

app.use("/auth/zenauth", zenAuthRouter);
// Legacy mount kept so already-registered /auth/chaiauth/callback URIs keep working seamlessly.
app.use("/auth/chaiauth", zenAuthRouter);

app.get("/", (req, res) => {
  return res.json({ message: " is up and running..." });
});

app.get("/health", (req, res) => {
  return res.json({ message: " server is healthy", healthy: true });
});

logger.debug(`openapi.json: ${env.BASE_URL}/openapi.json`);
app.get("/openapi.json", (req, res) => {
  return res.json(openApiDocument);
});

logger.debug(`docs: ${env.BASE_URL}/docs`);
app.use("/docs", apiReference({ url: "/openapi.json" }));

app.use(
  "/api",
  createOpenApiExpressMiddleware({
    router: serverRouter,
    createContext,
  }),
);

app.use(
  "/trpc",
  trpcExpress.createExpressMiddleware({
    router: serverRouter,
    createContext,
  }),
);

const BODY_PARSER_ERROR_TYPES = new Set([
  "entity.parse.failed",
  "entity.too.large",
  "encoding.unsupported",
  "charset.unsupported",
  "request.aborted",
  "request.size.invalid",
  "stream.not.readable",
]);

function getBodyParserClientError(err: unknown): {
  status: number;
  message: string;
  code: string;
} | null {
  if (!(err instanceof Error)) return null;

  const { status, statusCode, type } = err as Error & {
    status?: number;
    statusCode?: number;
    type?: string;
  };
  const httpStatus = statusCode ?? status;

  if (
    typeof httpStatus !== "number" ||
    httpStatus < 400 ||
    httpStatus >= 500 ||
    (typeof type !== "string" && !(err instanceof SyntaxError))
  ) {
    return null;
  }

  if (type && !BODY_PARSER_ERROR_TYPES.has(type) && !(err instanceof SyntaxError)) {
    return null;
  }

  if (httpStatus === 413 || type === "entity.too.large") {
    return {
      status: 413,
      message: "Request payload is too large.",
      code: "PAYLOAD_TOO_LARGE",
    };
  }

  if (err instanceof SyntaxError || type === "entity.parse.failed") {
    return {
      status: 400,
      message: "Invalid JSON payload.",
      code: "BAD_REQUEST",
    };
  }

  return {
    status: httpStatus,
    message: "Invalid request body.",
    code: "BAD_REQUEST",
  };
}

// Global Express Error Handler (Never leak stack traces, internal paths, or SQL to clients)
app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (res.headersSent) {
    return next(err);
  }

  const clientBodyError = getBodyParserClientError(err);
  if (clientBodyError) {
    logger.warn(`Rejected malformed request body on ${req.method} ${req.path}:`, {
      status: clientBodyError.status,
      code: clientBodyError.code,
    });
    return res.status(clientBodyError.status).json({
      error: {
        message: clientBodyError.message,
        code: clientBodyError.code,
      },
    });
  }

  logger.error("Unhandled server exception:", err);
  notifyServerError({ where: `${req.method} ${req.path}`, error: err });
  return res.status(500).json({
    error: {
      message: "An unexpected server error occurred. Please try again later.",
      code: "INTERNAL_SERVER_ERROR",
    },
  });
});

export default app;
