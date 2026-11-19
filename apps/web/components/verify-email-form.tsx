"use client";

import Link from "next/link";
import { VerifyEmail } from "@chaiauth/react";
import { cn } from "~/lib/utils";
import { ChaiAuthBoundary } from "~/components/auth/chaiauth-boundary";
import { CHAIAUTH_THEME_CLASS } from "~/components/auth/chaiauth-theme";

/** Opens from the link in the verification email (`/verify-email?token=…`). */
export function VerifyEmailForm({
  className,
  token,
  ...props
}: React.ComponentProps<"div"> & { token?: string }) {
  const signIn = (
    <Link
      href="/login"
      className="font-semibold text-foreground underline decoration-brand decoration-2 underline-offset-4 hover:decoration-foreground"
    >
      Continue to sign in →
    </Link>
  );

  return (
    <div className={cn("flex flex-col gap-5", className)} {...props}>
      <ChaiAuthBoundary>
        <div className={CHAIAUTH_THEME_CLASS}>
          <VerifyEmail token={token} footer={signIn} successFooter={signIn} />
        </div>
      </ChaiAuthBoundary>
    </div>
  );
}
