import { z } from "zod";

/**
 * =========================================================================
 * ⚙️ BACKEND CENTRAL ENVIRONMENT CONFIGURATION
 * =========================================================================
 * Backend me BASE_URL aur FRONTEND_URL strictly apps/api/.env se aate hain.
 * Code me kahin bhi localhost hardcoded nahi hai.
 * =========================================================================
 */

const envSchema = z.object({
  PORT: z.string().optional().default("8000"),
  NODE_ENV: z.enum(["development", "production", "prod"]).default("development"),

  // 1. Backend own public URL (OpenAPI docs, Scalar, webhooks)
  BASE_URL: z.string().min(1, "BASE_URL is required in apps/api/.env"),

  // 2. Allowed Frontend Client URL (For CORS & auth redirects)
  FRONTEND_URL: z.string().min(1, "FRONTEND_URL is required in apps/api/.env"),

  // 3. ZenAuth (OIDC provider) - login is disabled until CLIENT_ID + CLIENT_SECRET are set
  // Supports both ZENAUTH_* and legacy CHAIAUTH_* env vars so existing deployments stay intact.
  ZENAUTH_CLIENT_ID: z.string().optional(),
  ZENAUTH_CLIENT_SECRET: z.string().optional(),
  ZENAUTH_ISSUER: z.string().optional(),
  ZENAUTH_AUTHORIZE_URL: z.string().optional(),
  ZENAUTH_CALLBACK_PATH: z.string().optional(),
  CHAIAUTH_CLIENT_ID: z.string().optional(),
  CHAIAUTH_CLIENT_SECRET: z.string().optional(),
  CHAIAUTH_ISSUER: z.string().optional(),
  CHAIAUTH_AUTHORIZE_URL: z.string().optional(),
  JWT_SECRET: z.string().min(1, "JWT_SECRET is required"),
});

function createEnv(rawEnv: NodeJS.ProcessEnv) {
  const safeParseResult = envSchema.safeParse(rawEnv);
  if (!safeParseResult.success) throw new Error(safeParseResult.error.message);
  const data = safeParseResult.data;

  return {
    ...data,
    ZENAUTH_CLIENT_ID: data.ZENAUTH_CLIENT_ID || data.CHAIAUTH_CLIENT_ID,
    ZENAUTH_CLIENT_SECRET: data.ZENAUTH_CLIENT_SECRET || data.CHAIAUTH_CLIENT_SECRET,
    ZENAUTH_ISSUER: data.ZENAUTH_ISSUER || data.CHAIAUTH_ISSUER || "https://auth-api.kenilpatel.in",
    ZENAUTH_AUTHORIZE_URL:
      data.ZENAUTH_AUTHORIZE_URL ||
      data.CHAIAUTH_AUTHORIZE_URL ||
      "https://chaiauth.kenilpatel.in/authorize",
    ZENAUTH_CALLBACK_PATH: data.ZENAUTH_CALLBACK_PATH || "/auth/chaiauth/callback",
  };
}

export const env = createEnv(process.env);
