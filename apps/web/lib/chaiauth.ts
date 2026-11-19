import type { AuthContext } from "@chaiauth/react";
import { API_BASE_URL } from "~/config/api";

/**
 * ChaiAuth configuration for the embedded sign-in / sign-up forms.
 *
 * Flow (backend mode): our API creates the authorization context and keeps the PKCE verifier + client
 * secret; the browser posts credentials straight to ChaiAuth and then lands on our API's callback.
 * ChaiAuth only accepts those calls from the origin set as the app's "Application URL" in its console.
 */

/** Public value (not a secret). Same Client ID the API uses. */
export const CHAIAUTH_CLIENT_ID = process.env.NEXT_PUBLIC_CHAIAUTH_CLIENT_ID ?? "";

/** Base URL of the ChaiAuth API (the OpenID issuer). */
export const CHAIAUTH_API = (
  process.env.NEXT_PUBLIC_CHAIAUTH_API_URL || "https://auth-api.kenilpatel.in"
).replace(/\/+$/, "");

/** Our API route that finishes the sign-in. Must equal the redirect URI registered in ChaiAuth. */
export const CHAIAUTH_CALLBACK_URL = `${API_BASE_URL}/auth/chaiauth/callback`;

/** Cloudflare Turnstile site key for the sign-up form (add this site's domain to the widget). */
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || undefined;

/** Hosted ChaiAuth pages, used for flows that stay there (password reset). */
export const CHAIAUTH_WEB_URL = (
  process.env.NEXT_PUBLIC_CHAIAUTH_WEB_URL || "https://chaiauth.kenilpatel.in"
).replace(/\/+$/, "");

/** Asks our API to start one sign-in attempt. The API stores the secrets in an httpOnly cookie. */
export async function fetchAuthContext(redirect: string): Promise<AuthContext> {
  let res: Response;
  try {
    res = await fetch(
      `${API_BASE_URL}/auth/chaiauth/start?redirect=${encodeURIComponent(redirect)}`,
      {
        credentials: "include",
        cache: "no-store",
      },
    );
  } catch {
    throw new Error("Could not reach the server. Check your connection and try again.");
  }
  if (res.status === 503) throw new Error("ChaiAuth login is not configured on the server yet.");
  if (!res.ok) throw new Error("Could not start sign-in. Please try again.");
  return ((await res.json()) as { context: AuthContext }).context;
}
