"use client";

import type { ReactNode } from "react";
import { ChaiAuthProvider } from "@chaiauth/react";
import { AuthErrorBanner } from "~/components/auth/auth-error-banner";
import { ZENAUTH_API, ZENAUTH_CALLBACK_URL, ZENAUTH_CLIENT_ID } from "~/lib/zenauth";

/** Gives the auth forms access to the ZenAuth SDK, or says clearly that it is unavailable. */
export function ZenAuthBoundary({ children }: { children: ReactNode }) {
  if (!ZENAUTH_CLIENT_ID) {
    return (
      <AuthErrorBanner
        title="Sign-in is temporarily unavailable"
        description="Authentication is not configured on this environment yet. Please try again later."
        className="py-3"
      />
    );
  }

  return (
    <ChaiAuthProvider
      clientId={ZENAUTH_CLIENT_ID}
      redirectUri={ZENAUTH_CALLBACK_URL}
      issuer={ZENAUTH_API}
    >
      {children}
    </ChaiAuthProvider>
  );
}
