"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { IconArrowRight, IconBrandGoogle, IconLoader2, IconShieldCheck } from "@tabler/icons-react";
import { SignUpForm as ChaiAuthSignUpForm, useChaiAuth } from "@chaiauth/react";
import { toast } from "sonner";
import { cn, safeRedirectPath } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { AuthErrorBanner } from "~/components/auth/auth-error-banner";
import { useUser } from "~/hooks/api/auth";
import { ChaiAuthBoundary } from "~/components/auth/chaiauth-boundary";
import { CHAIAUTH_THEME_CLASS } from "~/components/auth/chaiauth-theme";
import { fetchAuthContext, TURNSTILE_SITE_KEY } from "~/lib/chaiauth";

/**
 * Accounts live in ChaiAuth. Sign-up is either Google (one click; Google already verified the email)
 * or the embedded email form below (ChaiAuth emails a verification link; afterwards the user signs in).
 */
type Props = React.ComponentProps<"div"> & { redirectUrl?: string };

export function SignupForm(props: Props) {
  return (
    <ChaiAuthBoundary>
      <SignupFormInner {...props} />
    </ChaiAuthBoundary>
  );
}

function SignupFormInner({ className, redirectUrl = "/dashboard", ...props }: Props) {
  const { signInWithProvider } = useChaiAuth();
  const { user, isLoading: isUserLoading } = useUser();
  const router = useRouter();

  const [errorBanner, setErrorBanner] = useState<{ title: string; description: string } | null>(
    null,
  );
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (!isUserLoading && user) {
      router.replace(safeRedirectPath(redirectUrl));
    }
  }, [user, isUserLoading, router, redirectUrl]);

  const onGoogle = async () => {
    setErrorBanner(null);
    setGoogleLoading(true);
    try {
      const context = await fetchAuthContext(safeRedirectPath(redirectUrl));
      await signInWithProvider("google", { context });
    } catch (err: unknown) {
      setGoogleLoading(false);
      const description =
        err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setErrorBanner({ title: "Google sign-up failed", description });
      toast.error("Google sign-up failed", { description });
    }
  };

  return (
    <div className={cn("flex flex-col gap-5", className)} {...props}>
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Create your account</h1>
        <p className="leading-relaxed text-foreground/70">
          Start building conversational forms. No credit card required.
        </p>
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
          <span>or</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        {/* Email + password: embedded ChaiAuth sign-up, themed with ChaiForm's colours */}
        <div className={CHAIAUTH_THEME_CLASS}>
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

      {/* Trust & Legal Row */}
      <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 border-t border-border/60">
        <div className="flex items-center gap-1.5">
          <IconShieldCheck className="size-4 text-emerald-500" />
          <span>No credit card required</span>
        </div>
        <p>
          By signing up, you agree to our{" "}
          <Link href="/terms" className="underline hover:text-foreground">
            Terms
          </Link>
          .
        </p>
      </div>

      {/* Switch to login */}
      <div className="text-center text-xs sm:text-sm text-muted-foreground pt-0.5">
        <span>Already have an account? </span>
        <Link
          href="/login"
          className="font-semibold text-foreground underline decoration-brand decoration-2 underline-offset-4 hover:decoration-foreground"
        >
          Sign in here →
        </Link>
      </div>
    </div>
  );
}
