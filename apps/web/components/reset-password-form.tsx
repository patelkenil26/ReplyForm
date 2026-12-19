"use client";

import Link from "next/link";
import { ResetPasswordForm as ChaiAuthResetPasswordForm } from "@chaiauth/react";
import { cn } from "~/lib/utils";
import { ZenAuthBoundary } from "~/components/auth/zenauth-boundary";
import { ZENAUTH_THEME_CLASS } from "~/components/auth/zenauth-theme";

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
      <ZenAuthBoundary>
        <div className={ZENAUTH_THEME_CLASS}>
          <ChaiAuthResetPasswordForm
            token={initialToken}
            footer={signInLink}
            successFooter={signInLink}
          />
        </div>
      </ZenAuthBoundary>
    </div>
  );
}
