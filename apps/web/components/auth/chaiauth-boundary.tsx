"use client";

import type { ReactNode } from "react";
import { ChaiAuthProvider } from "@chaiauth/react";
import { AuthErrorBanner } from "~/components/auth/auth-error-banner";
import { CHAIAUTH_API, CHAIAUTH_CALLBACK_URL, CHAIAUTH_CLIENT_ID } from "~/lib/chaiauth";

/** Gives the auth forms access to the ChaiAuth SDK, or says clearly that it is not configured. */
export function ChaiAuthBoundary({ children }: { children: ReactNode }) {
  if (!CHAIAUTH_CLIENT_ID) {
    return (
      <AuthErrorBanner
        title="ChaiAuth is not configured"
        description="Set NEXT_PUBLIC_CHAIAUTH_CLIENT_ID for the web app and restart it."
        className="py-3"
      />
    );
  }

  return (
    <ChaiAuthProvider
      clientId={CHAIAUTH_CLIENT_ID}
      redirectUri={CHAIAUTH_CALLBACK_URL}
      issuer={CHAIAUTH_API}
    >
      {children}
    </ChaiAuthProvider>
  );
}
