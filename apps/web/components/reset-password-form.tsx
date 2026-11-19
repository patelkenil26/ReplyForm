"use client";

import Link from "next/link";
import { ResetPasswordForm as ChaiAuthResetPasswordForm } from "@chaiauth/react";
import { cn } from "~/lib/utils";
import { ChaiAuthBoundary } from "~/components/auth/chaiauth-boundary";
import { CHAIAUTH_THEME_CLASS } from "~/components/auth/chaiauth-theme";

const signInLink = (
  <Link
    href="/login"
    className="font-semibold text-foreground underline decoration-brand decoration-2 underline-offset-4 hover:decoration-foreground"
  >
    Sign in →
  </Link>
);

/** Opens from the link in the reset email (`/reset-password?token=…`). */
export function ResetPasswordForm({
  className,
  initialToken,
  ...props
}: React.ComponentProps<"div"> & { initialToken?: string }) {
  return (
    <div className={cn("flex flex-col gap-5", className)} {...props}>
      <ChaiAuthBoundary>
        <div className={CHAIAUTH_THEME_CLASS}>
          <ChaiAuthResetPasswordForm
            token={initialToken}
            footer={signInLink}
            successFooter={signInLink}
          />
        </div>
      </ChaiAuthBoundary>
    </div>
  );
}
