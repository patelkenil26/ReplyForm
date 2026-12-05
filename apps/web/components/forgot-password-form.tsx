"use client";

import Link from "next/link";
import { IconArrowLeft } from "@tabler/icons-react";
import { ForgotPasswordForm as ChaiAuthForgotPasswordForm } from "@chaiauth/react";
import { cn } from "~/lib/utils";
import { ChaiAuthBoundary } from "~/components/auth/chaiauth-boundary";
import { CHAIAUTH_THEME_CLASS } from "~/components/auth/chaiauth-theme";
import { TURNSTILE_SITE_KEY } from "~/lib/chaiauth";

/**
 * Accounts live in ChaiAuth, but the user never sees it: the reset email goes out as Replyform and its
 * link opens our own /reset-password page.
 */
export function ForgotPasswordForm({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div className={cn("flex flex-col gap-5", className)} {...props}>
      <ChaiAuthBoundary>
        <div className={CHAIAUTH_THEME_CLASS}>
          <ChaiAuthForgotPasswordForm
            turnstileSiteKey={TURNSTILE_SITE_KEY}
            footer={
              <Link
                href="/login"
                className="inline-flex items-center gap-1 font-semibold text-foreground underline decoration-brand decoration-2 underline-offset-4 hover:decoration-foreground"
              >
                <IconArrowLeft className="size-3.5" />
                <span>Back to sign in</span>
              </Link>
            }
          />
        </div>
      </ChaiAuthBoundary>
    </div>
  );
}
