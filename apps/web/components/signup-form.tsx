"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { IconArrowRight, IconBrandGoogle, IconLoader2 } from "@tabler/icons-react";
import { SignUpForm as ChaiAuthSignUpForm } from "@chaiauth/react";
import { toast } from "sonner";
import { cn, safeRedirectPath } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { AuthErrorBanner } from "~/components/auth/auth-error-banner";
import { useUser } from "~/hooks/api/auth";
import { ZenAuthBoundary } from "~/components/auth/zenauth-boundary";
import { ZENAUTH_THEME_CLASS } from "~/components/auth/zenauth-theme";
import {
  formatClientAuthError,
  getCallbackAuthError,
  getProviderOAuthUrl,
  TURNSTILE_SITE_KEY,
} from "~/lib/zenauth";

/**
 * Accounts live in ZenAuth. Sign-up is either Google (one click; Google already verified the email)
 * or the embedded email form below (ZenAuth emails a verification link; afterwards the user signs in).
 */
type Props = React.ComponentProps<"div"> & { redirectUrl?: string; oauthError?: string };

export function SignupForm(props: Props) {
  return (
    <ZenAuthBoundary>
      <SignupFormInner {...props} />
    </ZenAuthBoundary>
  );
}

function SignupFormInner({ className, redirectUrl = "/dashboard", oauthError, ...props }: Props) {
  const { user, isLoading: isUserLoading } = useUser();
  const router = useRouter();

  const [errorBanner, setErrorBanner] = useState<{ title: string; description: string } | null>(
    () => getCallbackAuthError(oauthError),
  );
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (!isUserLoading && user) {
      router.replace(safeRedirectPath(redirectUrl));
    }
  }, [user, isUserLoading, router, redirectUrl]);

  const onGoogle = () => {
    setErrorBanner(null);
    setGoogleLoading(true);
    try {
      window.location.assign(
        getProviderOAuthUrl("google", safeRedirectPath(redirectUrl), "signup"),
      );
    } catch (err: unknown) {
      setGoogleLoading(false);
      const description = formatClientAuthError(err);
      setErrorBanner({ title: "Google sign-up failed", description });
      toast.error("Google sign-up failed", { description });
    }
  };

  return (
    <div className={cn("flex flex-col gap-5", className)} {...props}>
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Create your account</h1>
        <p className="leading-relaxed text-foreground/70">Free to start. No credit card needed.</p>
      </div>

      {errorBanner && (
        <AuthErrorBanner
          title={errorBanner.title}
          description={errorBanner.description}
          className="py-2.5"
        />
      )}

      <div className="space-y-3">
        {/* Google: one click, email already verified */}
        <Button
          type="button"
          disabled={googleLoading}
          onClick={() => void onGoogle()}
          className="w-full h-12 rounded-full bg-foreground text-background hover:bg-foreground/90 font-semibold text-sm gap-2 cursor-pointer shadow-none transition-colors disabled:opacity-50"
        >
          {googleLoading ? (
            <>
              <IconLoader2 className="size-4.5 animate-spin" />
              <span>Opening Google...</span>
            </>
          ) : (
            <>
              <IconBrandGoogle className="size-4.5" />
              <span>Sign up with Google</span>
              <IconArrowRight className="size-4.5" />
            </>
          )}
        </Button>

        <div className="relative flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          <span>or use your email</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        {/* Email + password: embedded ZenAuth sign-up, themed with ReplyForm's colours */}
        <div className={ZENAUTH_THEME_CLASS}>
          <ChaiAuthSignUpForm
            title={null}
            turnstileSiteKey={TURNSTILE_SITE_KEY}
            submitLabel="Create account with email"
            footer={
              <>
                We will email you a link to verify your address. After that,{" "}
                <Link
                  href="/login"
                  className="font-semibold text-foreground underline decoration-brand decoration-2 underline-offset-4 hover:decoration-foreground"
                >
                  sign in
                </Link>
                .
              </>
            }
          />
        </div>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        By signing up, you agree to our{" "}
        <Link href="/terms" className="underline hover:text-foreground">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="underline hover:text-foreground">
          Privacy policy
        </Link>
        .
      </p>
    </div>
  );
}
