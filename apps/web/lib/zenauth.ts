import type { AuthContext } from "@chaiauth/react";
import { API_BASE_URL } from "~/config/api";

/**
 * ZenAuth configuration for the embedded sign-in / sign-up forms.
 *
 * Flow (backend mode): our API creates the authorization context and keeps the PKCE verifier + client
 * secret; the browser posts credentials and then lands on our API's callback.
 */

/** Public value (not a secret). Same Client ID the API uses. */
export const ZENAUTH_CLIENT_ID =
  process.env.NEXT_PUBLIC_ZENAUTH_CLIENT_ID || process.env.NEXT_PUBLIC_CHAIAUTH_CLIENT_ID || "";

/** Base URL of the ZenAuth API (the OpenID issuer). */
export const ZENAUTH_API = (
  process.env.NEXT_PUBLIC_ZENAUTH_API_URL ||
  process.env.NEXT_PUBLIC_CHAIAUTH_API_URL ||
  "https://auth-api.kenilpatel.in"
).replace(/\/+$/, "");

const CALLBACK_PATH = process.env.NEXT_PUBLIC_ZENAUTH_CALLBACK_PATH || "/auth/chaiauth/callback";

/** Our API route that finishes the sign-in. Must equal the redirect URI registered for this app. */
export const ZENAUTH_CALLBACK_URL = `${API_BASE_URL}${CALLBACK_PATH.startsWith("/") ? CALLBACK_PATH : `/${CALLBACK_PATH}`}`;

/** Cloudflare Turnstile site key for the sign-up form (add this site's domain to the widget). */
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || undefined;

/** Builds our backend OAuth start URL so rate limits or provider failures stay on ReplyForm. */
export function getProviderOAuthUrl(
  provider: string,
  redirect: string,
  source: "login" | "signup" = "login",
): string {
  const params = new URLSearchParams({ redirect, source });
  return `${API_BASE_URL}/auth/zenauth/provider/${encodeURIComponent(provider)}?${params.toString()}`;
}

const CALLBACK_AUTH_ERRORS: Record<string, { title: string; description: string }> = {
  rate_limited: {
    title: "Too many sign-in attempts",
    description: "You have tried signing in too many times. Please wait a minute and try again.",
  },
  oauth_unavailable: {
    title: "Sign-in unavailable",
    description: "We could not start Google sign-in right now. Please try again in a moment.",
  },
  auth_not_configured: {
    title: "Sign-in unavailable",
    description: "Sign-in is temporarily unavailable. Please try again later.",
  },
  chaiauth_not_configured: {
    title: "Sign-in unavailable",
    description: "Sign-in is temporarily unavailable. Please try again later.",
  },
  auth_denied: {
    title: "Sign-in cancelled",
    description: "Sign-in was cancelled or denied. Please try again.",
  },
  chaiauth_denied: {
    title: "Sign-in cancelled",
    description: "Sign-in was cancelled or denied. Please try again.",
  },
  auth_expired: {
    title: "Session expired",
    description: "Your sign-in attempt expired. Please try again.",
  },
  chaiauth_expired: {
    title: "Session expired",
    description: "Your sign-in attempt expired. Please try again.",
  },
  auth_no_email: {
    title: "Email not provided",
    description: "Your account did not share an email address with us. Please try another method.",
  },
  chaiauth_no_email: {
    title: "Email not provided",
    description: "Your account did not share an email address with us. Please try another method.",
  },
  email_not_verified: {
    title: "Email not verified",
    description: "Please verify your email address before signing in.",
  },
  signups_closed: {
    title: "Sign-ups closed",
    description: "New sign-ups are closed right now. Only existing accounts can sign in.",
  },
};

export function getCallbackAuthError(
  errorCode?: string,
): { title: string; description: string } | null {
  if (!errorCode) return null;
  return (
    CALLBACK_AUTH_ERRORS[errorCode] ?? {
      title: "Sign-in failed",
      description: "We could not sign you in right now. Please try again.",
    }
  );
}

/** Ensures client-side auth errors never expose internal provider names or raw HTTP codes. */
export function formatClientAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : "";
  const lower = raw.toLowerCase();

  if (
    lower.includes("429") ||
    lower.includes("rate limit") ||
    lower.includes("rate_limit") ||
    lower.includes("too many")
  ) {
    return "Too many attempts. Please wait a minute and try again.";
  }

  if (
    lower.includes("request failed (5") ||
    lower.includes("could not reach") ||
    lower.includes("failed to fetch")
  ) {
    return "Sign-in service is temporarily unavailable. Please try again in a moment.";
  }

  if (!raw) {
    return "Something went wrong. Please try again.";
  }

  return raw.replace(/\b(chaiauth|zenauth)\b/gi, "ReplyForm");
}

/** Asks our API to start one sign-in attempt. The API stores the secrets in an httpOnly cookie. */
export async function fetchAuthContext(
  redirect: string,
  method?: "password" | "email_code",
): Promise<AuthContext> {
  let res: Response;
  const params = new URLSearchParams({ redirect });
  if (method) params.set("method", method);
  try {
    res = await fetch(`${API_BASE_URL}/auth/zenauth/start?${params.toString()}`, {
      credentials: "include",
      cache: "no-store",
    });
  } catch {
    throw new Error("Could not reach the server. Check your connection and try again.");
  }
  if (res.status === 429) {
    throw new Error("Too many sign-in attempts. Please wait a minute and try again.");
  }
  if (res.status === 503) {
    throw new Error("Sign-in is temporarily unavailable. Please try again later.");
  }
  if (!res.ok) throw new Error("Could not start sign-in. Please try again.");
  return ((await res.json()) as { context: AuthContext }).context;
}
