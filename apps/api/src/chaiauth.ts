import { isAppError } from "@repo/services/errors";
import crypto from "node:crypto";
import { Router, type Request, type Response } from "express";
import { SignJWT, jwtVerify, createRemoteJWKSet } from "jose";
import { logger } from "@repo/logger";
import { UserService, type ChaiAuthLoginContext } from "@repo/services";
import { env } from "./env";

/**
 * ChaiAuth (OIDC) login: Authorization Code + PKCE (S256), handled entirely on the backend.
 *
 *   GET /auth/chaiauth/login?redirect=/dashboard   -> redirects to ChaiAuth's hosted page
 *   GET /auth/chaiauth/start?redirect=/dashboard   -> JSON authorization context for our EMBEDDED form
 *   GET /auth/chaiauth/callback                    -> exchanges the code, then sets the SAME
 *                                                     `authentication-token` cookie as email/password
 *
 * Register this redirect URI in the ChaiAuth developer console:
 *   <BASE_URL>/auth/chaiauth/callback   (e.g. http://localhost:8000/auth/chaiauth/callback)
 */

const FLOW_COOKIE = "chaiauth-flow";
const AUTH_COOKIE = "authentication-token";
const FLOW_TTL_MS = 10 * 60 * 1000;
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // must match the 30d session JWT
const isProduction = env.NODE_ENV === "production" || env.NODE_ENV === "prod";

const userService = new UserService();
const jwks = createRemoteJWKSet(new URL(`${env.CHAIAUTH_ISSUER}/.well-known/jwks.json`));
const flowKey = new TextEncoder().encode(env.JWT_SECRET);

const callbackUrl = () => `${env.BASE_URL.replace(/\/+$/, "")}/auth/chaiauth/callback`;
const frontend = () => env.FRONTEND_URL.replace(/\/+$/, "");

const b64url = (buf: Buffer) => buf.toString("base64url");

/** Same rule as the web app: only same-origin relative paths are allowed. */
function safePath(path: unknown, fallback = "/dashboard") {
  if (typeof path !== "string") return fallback;
  if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) return fallback;
  return path;
}

function failToLogin(res: Response, code: string) {
  res.clearCookie(FLOW_COOKIE, { path: "/" });
  return res.redirect(`${frontend()}/login?error=${encodeURIComponent(code)}`);
}

export const chaiAuthRouter = Router();

/**
 * Starts one sign-in attempt: creates state / nonce / PKCE and stores them in a signed, httpOnly
 * cookie. The verifier never reaches the browser; only the public authorization context does.
 */
async function beginFlow(res: Response, rawReturnTo: unknown) {
  const state = b64url(crypto.randomBytes(24));
  const nonce = b64url(crypto.randomBytes(24));
  const verifier = b64url(crypto.randomBytes(48));
  const challenge = b64url(crypto.createHash("sha256").update(verifier).digest());
  const returnTo = safePath(rawReturnTo);

  const flowToken = await new SignJWT({
    purpose: "chaiauth_flow",
    state,
    nonce,
    verifier,
    returnTo,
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
    client_id: env.CHAIAUTH_CLIENT_ID!,
    redirect_uri: callbackUrl(),
    // login_context: ChaiAuth also tells us the device, IP and approximate location of this sign-in
    scope: "openid profile email login_context",
    state,
    nonce,
    code_challenge: challenge,
    code_challenge_method: "S256" as const,
  };
}

const isConfigured = () => Boolean(env.CHAIAUTH_CLIENT_ID && env.CHAIAUTH_CLIENT_SECRET);

/** Redirect flow: send the browser to ChaiAuth's hosted sign-in page. */
chaiAuthRouter.get("/login", async (req: Request, res: Response) => {
  if (!isConfigured()) {
    logger.error("[ChaiAuth] CHAIAUTH_CLIENT_ID / CHAIAUTH_CLIENT_SECRET are not configured");
    return failToLogin(res, "chaiauth_not_configured");
  }

  const context = await beginFlow(res, req.query.redirect);
  const url = new URL(env.CHAIAUTH_AUTHORIZE_URL);
  url.search = new URLSearchParams({ response_type: "code", ...context }).toString();
  return res.redirect(url.toString());
});

/**
 * Embedded flow: our own sign-in form asks for an authorization context, posts the user's
 * credentials straight to ChaiAuth, then navigates to /callback with the code it got back.
 * The user never leaves our site.
 */
chaiAuthRouter.get("/start", async (req: Request, res: Response) => {
  if (!isConfigured()) {
    logger.error("[ChaiAuth] CHAIAUTH_CLIENT_ID / CHAIAUTH_CLIENT_SECRET are not configured");
    return res.status(503).json({ error: "chaiauth_not_configured" });
  }
  res.setHeader("Cache-Control", "no-store");
  return res.json({ context: await beginFlow(res, req.query.redirect) });
});

chaiAuthRouter.get("/callback", async (req: Request, res: Response) => {
  try {
    if (typeof req.query.error === "string") {
      logger.warn("[ChaiAuth] Provider returned an error", { error: req.query.error });
      return failToLogin(res, "chaiauth_denied");
    }

    const code = typeof req.query.code === "string" ? req.query.code : null;
    const state = typeof req.query.state === "string" ? req.query.state : null;
    const flowCookie = req.cookies?.[FLOW_COOKIE] as string | undefined;
    if (!code || !state || !flowCookie) return failToLogin(res, "chaiauth_invalid_request");

    // 1. Recover and validate the per-request state
    let flow: { state: string; nonce: string; verifier: string; returnTo: string };
    try {
      const { payload } = await jwtVerify(flowCookie, flowKey, { algorithms: ["HS256"] });
      if (payload.purpose !== "chaiauth_flow") throw new Error("wrong purpose");
      flow = payload as unknown as typeof flow;
    } catch {
      return failToLogin(res, "chaiauth_expired");
    }

    const a = Buffer.from(state);
    const b = Buffer.from(flow.state);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return failToLogin(res, "chaiauth_invalid_state");
    }

    // 2. Exchange the code (server-side, with the client secret + PKCE verifier)
    const tokenRes = await fetch(`${env.CHAIAUTH_ISSUER}/o/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        client_id: env.CHAIAUTH_CLIENT_ID!,
        client_secret: env.CHAIAUTH_CLIENT_SECRET!,
        code,
        redirect_uri: callbackUrl(),
        code_verifier: flow.verifier,
      }),
    });
    if (!tokenRes.ok) {
      logger.error("[ChaiAuth] Token exchange failed", {
        status: tokenRes.status,
        body: (await tokenRes.text()).slice(0, 300),
      });
      return failToLogin(res, "chaiauth_token_exchange_failed");
    }
    const tokens = (await tokenRes.json()) as { id_token?: string; access_token?: string };
    if (!tokens.id_token) return failToLogin(res, "chaiauth_no_id_token");

    // 3. Verify the ID token: RS256 signature (JWKS), issuer, audience, expiry, nonce
    const { payload: claims } = await jwtVerify(tokens.id_token, jwks, {
      issuer: env.CHAIAUTH_ISSUER,
      audience: env.CHAIAUTH_CLIENT_ID!,
      algorithms: ["RS256"],
    });
    if (claims.nonce !== flow.nonce) return failToLogin(res, "chaiauth_invalid_nonce");

    // 4. Email/name may not be inside the ID token; fall back to /o/userinfo
    let email = claims.email as string | undefined;
    let name = claims.name as string | undefined;
    let emailVerified = claims.email_verified as boolean | undefined;
    if ((!email || emailVerified === undefined) && tokens.access_token) {
      const infoRes = await fetch(`${env.CHAIAUTH_ISSUER}/o/userinfo`, {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });
      if (infoRes.ok) {
        const info = (await infoRes.json()) as Record<string, unknown>;
        if (info.sub && info.sub !== claims.sub) return failToLogin(res, "chaiauth_sub_mismatch");
        email ??= info.email as string | undefined;
        name ??= info.name as string | undefined;
        emailVerified ??= info.email_verified as boolean | undefined;
      }
    }
    if (!email) return failToLogin(res, "chaiauth_no_email");

    // 5. Map to a local user and issue the normal session cookie
    const loginContext = claims.login_context as ChaiAuthLoginContext | undefined;
    const { id: userId, token } = await userService.signInWithExternalIdentity(
      {
        email,
        fullName: name,
        emailVerified: emailVerified === true,
      },
      loginContext,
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
    if (isAppError(err) && err.code === "FORBIDDEN") return failToLogin(res, "signups_closed");
    logger.error("[ChaiAuth] Callback failed", { error: err });
    return failToLogin(res, "chaiauth_failed");
  }
});
