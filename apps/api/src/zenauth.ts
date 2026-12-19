import { isAppError } from "@repo/services/errors";
import crypto from "node:crypto";
import { Router, type Request, type Response } from "express";
import { SignJWT, jwtVerify, createRemoteJWKSet } from "jose";
import { logger } from "@repo/logger";
import { UserService, type ZenAuthLoginContext } from "@repo/services";
import { env } from "./env";

/**
 * ZenAuth (OIDC) login: Authorization Code + PKCE (S256), handled entirely on the backend.
 *
 *   GET /auth/zenauth/login?redirect=/dashboard       -> redirects to ReplyForm /login
 *   GET /auth/zenauth/start?redirect=/dashboard       -> JSON authorization context for embedded form
 *   GET /auth/zenauth/provider/:provider              -> preflighted social OAuth redirect
 *   GET /auth/zenauth/callback (or legacy /chaiauth)  -> exchanges code and sets `authentication-token`
 */

const FLOW_COOKIE = "zenauth-flow";
const AUTH_COOKIE = "authentication-token";
const FLOW_TTL_MS = 10 * 60 * 1000;
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // must match the 30d session JWT
const isProduction = env.NODE_ENV === "production" || env.NODE_ENV === "prod";

const userService = new UserService();
const jwks = createRemoteJWKSet(new URL(`${env.ZENAUTH_ISSUER}/.well-known/jwks.json`));
const flowKey = new TextEncoder().encode(env.JWT_SECRET);

const callbackUrl = () => {
  const path = env.ZENAUTH_CALLBACK_PATH.startsWith("/")
    ? env.ZENAUTH_CALLBACK_PATH
    : `/${env.ZENAUTH_CALLBACK_PATH}`;
  return `${env.BASE_URL.replace(/\/+$/, "")}${path}`;
};
const frontend = () => env.FRONTEND_URL.replace(/\/+$/, "");

const b64url = (buf: Buffer) => buf.toString("base64url");

/** Same rule as the web app: only same-origin relative paths are allowed. */
function safePath(path: unknown, fallback = "/dashboard") {
  if (typeof path !== "string") return fallback;
  if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) return fallback;
  return path;
}

function failToLogin(res: Response, code: string, errorPath: "/login" | "/signup" = "/login") {
  res.clearCookie(FLOW_COOKIE, { path: "/" });
  return res.redirect(`${frontend()}${errorPath}?error=${encodeURIComponent(code)}`);
}

function isRateLimitSignal(raw: string): boolean {
  const lower = raw.toLowerCase();
  return (
    lower.includes("429") ||
    lower.includes("rate_limit") ||
    lower.includes("rate limit") ||
    lower.includes("too_many_requests") ||
    lower.includes("too many")
  );
}

function isHostedAuthUrl(rawLocation: string): boolean {
  try {
    const target = new URL(rawLocation, env.ZENAUTH_ISSUER);
    const hostedHost = new URL(env.ZENAUTH_AUTHORIZE_URL).hostname.toLowerCase();
    const issuerHost = new URL(env.ZENAUTH_ISSUER).hostname.toLowerCase();
    const host = target.hostname.toLowerCase();

    if (host === hostedHost || host.includes("zenauth") || host.includes("chaiauth")) {
      // Allow API OAuth provider endpoints on the issuer host, block hosted login UI pages
      if (host === issuerHost && target.pathname.startsWith("/api/auth/providers/")) {
        return false;
      }
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

export const zenAuthRouter = Router();

/**
 * Starts one sign-in attempt: creates state / nonce / PKCE and stores them in a signed, httpOnly
 * cookie. The verifier never reaches the browser; only the public authorization context does.
 */
async function beginFlow(
  res: Response,
  rawReturnTo: unknown,
  errorPath: "/login" | "/signup" = "/login",
  authMethod?: string,
) {
  const state = b64url(crypto.randomBytes(24));
  const nonce = b64url(crypto.randomBytes(24));
  const verifier = b64url(crypto.randomBytes(48));
  const challenge = b64url(crypto.createHash("sha256").update(verifier).digest());
  const returnTo = safePath(rawReturnTo);

  const flowToken = await new SignJWT({
    purpose: "zenauth_flow",
    state,
    nonce,
    verifier,
    returnTo,
    errorPath,
    ...(authMethod ? { authMethod } : {}),
  })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("10m")
    .sign(flowKey);

  res.cookie(FLOW_COOKIE, flowToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax", // callback is a top-level GET navigation, so Lax is sent
    path: "/",
    maxAge: FLOW_TTL_MS,
  });

  return {
    client_id: env.ZENAUTH_CLIENT_ID!,
    redirect_uri: callbackUrl(),
    // login_context: ZenAuth also tells us the device, IP and approximate location of this sign-in
    scope: "openid profile email login_context",
    state,
    nonce,
    code_challenge: challenge,
    code_challenge_method: "S256" as const,
  };
}

const isConfigured = () => Boolean(env.ZENAUTH_CLIENT_ID && env.ZENAUTH_CLIENT_SECRET);

/** Never send users to an external hosted auth UI; always keep them on ReplyForm's own /login page. */
zenAuthRouter.get("/login", (req: Request, res: Response) => {
  const redirect = safePath(req.query.redirect);
  return res.redirect(`${frontend()}/login?redirect=${encodeURIComponent(redirect)}`);
});

/**
 * Starts social OAuth (e.g. Google) via our backend so upstream rate limits (429), downtime,
 * or hosted auth redirects are caught and kept on ReplyForm instead of showing ZenAuth.
 */
zenAuthRouter.get("/provider/:provider", async (req: Request, res: Response) => {
  const provider = String(req.params.provider || "")
    .trim()
    .toLowerCase();
  const errorPath: "/login" | "/signup" = req.query.source === "signup" ? "/signup" : "/login";

  if (!/^[a-z0-9_-]{1,32}$/.test(provider)) {
    return failToLogin(res, "oauth_unavailable", errorPath);
  }
  if (!isConfigured()) {
    logger.error("[ZenAuth] ZENAUTH_CLIENT_ID / ZENAUTH_CLIENT_SECRET are not configured");
    return failToLogin(res, "auth_not_configured", errorPath);
  }

  try {
    const context = await beginFlow(res, req.query.redirect, errorPath, provider);
    const providerUrl = new URL(
      `${env.ZENAUTH_ISSUER.replace(/\/+$/, "")}/api/auth/providers/${encodeURIComponent(provider)}`,
    );
    providerUrl.searchParams.set("proxy_state", JSON.stringify(context));

    const forwardHeaders: Record<string, string> = {
      Accept: "text/html,application/xhtml+xml,application/json",
    };
    if (req.ip) forwardHeaders["X-Forwarded-For"] = req.ip;
    if (typeof req.headers["user-agent"] === "string") {
      forwardHeaders["User-Agent"] = req.headers["user-agent"];
    }

    const upstream = await fetch(providerUrl.toString(), {
      method: "GET",
      redirect: "manual",
      headers: forwardHeaders,
      signal: AbortSignal.timeout(8000),
    });

    if (upstream.status === 429) {
      logger.warn("[ZenAuth] Provider preflight rate-limited", { provider });
      return failToLogin(res, "rate_limited", errorPath);
    }

    if (upstream.status >= 300 && upstream.status < 400) {
      const location = upstream.headers.get("location");
      if (!location) {
        return failToLogin(res, "oauth_unavailable", errorPath);
      }

      if (isHostedAuthUrl(location)) {
        const locationError = (() => {
          try {
            const u = new URL(location, env.ZENAUTH_ISSUER);
            return `${u.searchParams.get("error") ?? ""} ${u.searchParams.get("error_description") ?? ""}`;
          } catch {
            return "";
          }
        })();
        logger.warn("[ZenAuth] Blocked redirect to hosted auth UI", { provider, location });
        return failToLogin(
          res,
          isRateLimitSignal(locationError) ? "rate_limited" : "oauth_unavailable",
          errorPath,
        );
      }

      const setCookies =
        typeof upstream.headers.getSetCookie === "function"
          ? upstream.headers.getSetCookie()
          : upstream.headers.get("set-cookie")
            ? [upstream.headers.get("set-cookie")!]
            : [];

      // If upstream sets an OAuth state cookie on its domain, send the browser via providerUrl so
      // the browser keeps that cookie; otherwise redirect directly to the external OAuth provider.
      if (setCookies.length > 0) {
        return res.redirect(providerUrl.toString());
      }
      return res.redirect(new URL(location, env.ZENAUTH_ISSUER).toString());
    }

    logger.warn("[ZenAuth] Unexpected status from OAuth provider", {
      provider,
      status: upstream.status,
    });
    return failToLogin(res, "oauth_unavailable", errorPath);
  } catch (err) {
    logger.error("[ZenAuth] Failed to initiate provider OAuth", { provider, error: err });
    return failToLogin(res, "oauth_unavailable", errorPath);
  }
});

/**
 * Embedded flow: our own sign-in form asks for an authorization context, posts the user's
 * credentials straight to ZenAuth, then navigates to /callback with the code it got back.
 * The user never leaves our site.
 */
zenAuthRouter.get("/start", async (req: Request, res: Response) => {
  if (!isConfigured()) {
    logger.error("[ZenAuth] ZENAUTH_CLIENT_ID / ZENAUTH_CLIENT_SECRET are not configured");
    return res.status(503).json({ error: "auth_not_configured" });
  }
  const rawMethod =
    typeof req.query.method === "string" ? req.query.method.trim().toLowerCase() : "";
  const authMethod = /^[a-z0-9_-]{1,32}$/.test(rawMethod) ? rawMethod : undefined;
  res.setHeader("Cache-Control", "no-store");
  return res.json({ context: await beginFlow(res, req.query.redirect, "/login", authMethod) });
});

zenAuthRouter.get("/callback", async (req: Request, res: Response) => {
  let errorPath: "/login" | "/signup" = "/login";
  try {
    const flowCookie = req.cookies?.[FLOW_COOKIE] as string | undefined;

    if (typeof req.query.error === "string") {
      const errRaw = `${req.query.error} ${typeof req.query.error_description === "string" ? req.query.error_description : ""}`;
      logger.warn("[ZenAuth] Provider returned an error", { error: req.query.error });
      return failToLogin(
        res,
        isRateLimitSignal(errRaw) ? "rate_limited" : "auth_denied",
        errorPath,
      );
    }

    const code = typeof req.query.code === "string" ? req.query.code : null;
    const state = typeof req.query.state === "string" ? req.query.state : null;
    if (!code || !state || !flowCookie) return failToLogin(res, "auth_invalid_request", errorPath);

    // 1. Recover and validate the per-request state
    let flow: {
      state: string;
      nonce: string;
      verifier: string;
      returnTo: string;
      errorPath?: "/login" | "/signup";
      authMethod?: string;
    };
    try {
      const { payload } = await jwtVerify(flowCookie, flowKey, { algorithms: ["HS256"] });
      if (payload.purpose !== "zenauth_flow") throw new Error("wrong purpose");
      flow = payload as unknown as typeof flow;
      if (flow.errorPath === "/signup") errorPath = "/signup";
    } catch {
      return failToLogin(res, "auth_expired", errorPath);
    }

    const a = Buffer.from(state);
    const b = Buffer.from(flow.state);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return failToLogin(res, "auth_invalid_state", errorPath);
    }

    // 2. Exchange the code (server-side, with the client secret + PKCE verifier)
    const tokenRes = await fetch(`${env.ZENAUTH_ISSUER}/o/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        client_id: env.ZENAUTH_CLIENT_ID!,
        client_secret: env.ZENAUTH_CLIENT_SECRET!,
        code,
        redirect_uri: callbackUrl(),
        code_verifier: flow.verifier,
      }),
    });
    if (!tokenRes.ok) {
      const bodyText = (await tokenRes.text()).slice(0, 300);
      logger.error("[ZenAuth] Token exchange failed", {
        status: tokenRes.status,
        body: bodyText,
      });
      if (tokenRes.status === 429 || isRateLimitSignal(bodyText)) {
        return failToLogin(res, "rate_limited", errorPath);
      }
      return failToLogin(res, "auth_token_exchange_failed", errorPath);
    }
    const tokens = (await tokenRes.json()) as { id_token?: string; access_token?: string };
    if (!tokens.id_token) return failToLogin(res, "auth_no_id_token", errorPath);

    // 3. Verify the ID token: RS256 signature (JWKS), issuer, audience, expiry, nonce
    const { payload: claims } = await jwtVerify(tokens.id_token, jwks, {
      issuer: env.ZENAUTH_ISSUER,
      audience: env.ZENAUTH_CLIENT_ID!,
      algorithms: ["RS256"],
    });
    if (claims.nonce !== flow.nonce) return failToLogin(res, "auth_invalid_nonce", errorPath);

    // 4. Email/name may not be inside the ID token; fall back to /o/userinfo
    let email = claims.email as string | undefined;
    let name = claims.name as string | undefined;
    let emailVerified = claims.email_verified as boolean | undefined;
    if ((!email || emailVerified === undefined) && tokens.access_token) {
      const infoRes = await fetch(`${env.ZENAUTH_ISSUER}/o/userinfo`, {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });
      if (infoRes.ok) {
        const info = (await infoRes.json()) as Record<string, unknown>;
        if (info.sub && info.sub !== claims.sub) {
          return failToLogin(res, "auth_sub_mismatch", errorPath);
        }
        email ??= info.email as string | undefined;
        name ??= info.name as string | undefined;
        emailVerified ??= info.email_verified as boolean | undefined;
      }
    }
    if (!email) return failToLogin(res, "auth_no_email", errorPath);

    // 5. Map to a local user and issue the normal session cookie
    const loginContext = claims.login_context as ZenAuthLoginContext | undefined;
    const { id: userId, token } = await userService.signInWithExternalIdentity(
      {
        email,
        fullName: name,
        emailVerified: emailVerified === true,
      },
      loginContext,
      flow.authMethod ?? "Email / OAuth",
    );
    await userService.recordLoginEvent(userId, loginContext);

    res.clearCookie(FLOW_COOKIE, { path: "/" });
    res.cookie(AUTH_COOKIE, token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_TTL_MS,
    });
    return res.redirect(`${frontend()}${safePath(flow.returnTo)}`);
  } catch (err) {
    if (isAppError(err) && err.code === "FORBIDDEN") {
      return failToLogin(res, "signups_closed", errorPath);
    }
    if (isAppError(err) && err.code === "UNAUTHORIZED") {
      return failToLogin(res, "email_not_verified", errorPath);
    }
    logger.error("[ZenAuth] Callback failed", { error: err });
    return failToLogin(res, "auth_failed", errorPath);
  }
});
