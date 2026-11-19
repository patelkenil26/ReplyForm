"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  IconMail,
  IconLock,
  IconArrowRight,
  IconBrandGoogle,
  IconLoader2,
  IconKey,
} from "@tabler/icons-react";
import { toast } from "sonner";
import { useChaiAuth, type AuthContext, type SignInResult } from "@chaiauth/react";
import { cn, safeRedirectPath } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { AuthErrorBanner } from "~/components/auth/auth-error-banner";
import { ChaiAuthBoundary } from "~/components/auth/chaiauth-boundary";
import { PasswordInput } from "~/components/auth/password-input";
import { useUser } from "~/hooks/api/auth";
import { fetchAuthContext } from "~/lib/chaiauth";

const CHAIAUTH_ERRORS: Record<string, string> = {
  chaiauth_not_configured: "ChaiAuth login is not configured on the server yet.",
  chaiauth_denied: "ChaiAuth sign-in was cancelled or denied.",
  chaiauth_expired: "Your sign-in attempt expired. Please try again.",
  chaiauth_no_email: "ChaiAuth did not share an email address with us.",
};

type Step = "credentials" | "code" | "mfa";

const INPUT_CLASS =
  "h-12 rounded-xl border-0 bg-card px-4 text-sm shadow-none ring-1 ring-border transition-shadow placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-foreground";
const PRIMARY_BUTTON_CLASS =
  "w-full h-12 mt-2 rounded-full bg-foreground text-background hover:bg-foreground/90 font-semibold text-sm gap-2 cursor-pointer shadow-none transition-colors disabled:opacity-50";
const LINK_CLASS =
  "text-sm font-semibold text-foreground underline decoration-brand decoration-2 underline-offset-4 hover:decoration-foreground cursor-pointer";

type Props = React.ComponentProps<"div"> & { redirectUrl?: string; oauthError?: string };

export function LoginForm(props: Props) {
  return (
    <ChaiAuthBoundary>
      <LoginFormInner {...props} />
    </ChaiAuthBoundary>
  );
}

function LoginFormInner({ className, redirectUrl = "/dashboard", oauthError, ...props }: Props) {
  const { user, isLoading: isUserLoading } = useUser();
  const router = useRouter();
  const { signInWithPassword, signInWithEmailCode, sendEmailCode, verifyMfa, signInWithProvider } =
    useChaiAuth();

  const target = safeRedirectPath(redirectUrl);

  const [step, setStep] = useState<Step>("credentials");
  const [passwordless, setPasswordless] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [mfa, setMfa] = useState<{ token: string; context: AuthContext } | null>(null);
  /** "submit", or "google" while redirecting to Google. */
  const [pending, setPending] = useState<"submit" | "google" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<{ title: string; description: string } | null>(
    oauthError
      ? {
          title: "ChaiAuth sign-in failed",
          description:
            CHAIAUTH_ERRORS[oauthError] ??
            "We could not sign you in with ChaiAuth. Please try again.",
        }
      : null,
  );

  useEffect(() => {
    if (!isUserLoading && user) router.replace(target);
  }, [user, isUserLoading, router, target]);

  const busy = pending !== null;

  const fail = (err: unknown, title: string) => {
    const description =
      err instanceof Error ? err.message : "Something went wrong. Please try again.";
    setErrorBanner({ title, description });
    toast.error(title, { description });
    setPending(null);
  };

  const run = async (kind: "submit" | "google", title: string, task: () => Promise<void>) => {
    setErrorBanner(null);
    setNotice(null);
    setPending(kind);
    try {
      await task();
    } catch (err) {
      fail(err, title);
    }
  };

  /** A fresh authorization context per attempt: our API keeps the PKCE verifier and client secret. */
  const getContext = () => fetchAuthContext(target);

  const handleResult = (result: SignInResult) => {
    if (result.status === "mfa_required") {
      setMfa({ token: result.mfaToken, context: result.context });
      setCode("");
      setStep("mfa");
      setPending(null);
    }
    // "complete": the browser is already navigating to our API's callback. Keep the button busy.
  };

  const onPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    void run("submit", "Sign-in failed", async () => {
      const context = await getContext();
      handleResult(
        await signInWithPassword({ email: email.trim().toLowerCase(), password }, { context }),
      );
    });
  };

  const requestCode = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (busy) return;
    void run("submit", "Could not send the code", async () => {
      await sendEmailCode(email.trim().toLowerCase());
      setCode("");
      setStep("code");
      setNotice(`If an account exists for ${email.trim()}, we sent a 6-digit code to it.`);
      setPending(null);
    });
  };

  const onCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    void run("submit", "Sign-in failed", async () => {
      const context = await getContext();
      handleResult(
        await signInWithEmailCode({ email: email.trim().toLowerCase(), code }, { context }),
      );
    });
  };

  const onMfa = (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !mfa) return;
    void run("submit", "Verification failed", async () => {
      handleResult(
        await verifyMfa({ mfaToken: mfa.token, code, context: mfa.context }, { backend: true }),
      );
    });
  };

  const onGoogle = () =>
    void run("google", "Google sign-in failed", async () => {
      const context = await getContext();
      await signInWithProvider("google", { context });
    });

  const backToStart = () => {
    setStep("credentials");
    setMfa(null);
    setCode("");
    setErrorBanner(null);
    setNotice(null);
  };

  const header = (title: string, description: string) => (
    <div className="space-y-2">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      <p className="leading-relaxed text-foreground/70">{description}</p>
    </div>
  );

  const banner = errorBanner && (
    <AuthErrorBanner
      title={errorBanner.title}
      description={errorBanner.description}
      className="py-3"
    />
  );
  const noticeBlock = notice && (
    <p role="status" className="rounded-xl bg-secondary px-3.5 py-2.5 text-sm text-foreground/75">
      {notice}
    </p>
  );
  const spinner = <IconLoader2 className="size-4.5 animate-spin" />;

  // ── Two-factor step ──────────────────────────────────────
  if (step === "mfa") {
    return (
      <div className={cn("flex flex-col gap-6", className)} {...props}>
        {header(
          "Two-step verification",
          "Enter the 6-digit code from your authenticator app, or one of your 8-character backup codes.",
        )}
        {banner}
        <form onSubmit={onMfa} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="mfa-code"
              className="text-sm font-medium text-foreground flex items-center gap-1.5"
            >
              <IconKey className="size-3.5 text-muted-foreground" />
              <span>Authentication code</span>
            </label>
            <Input
              id="mfa-code"
              autoFocus
              autoComplete="one-time-code"
              maxLength={8}
              value={code}
              onChange={(e) => setCode(e.target.value.trim())}
              className={cn(INPUT_CLASS, "tracking-widest font-mono")}
            />
          </div>
          <Button type="submit" disabled={busy || code.length < 6} className={PRIMARY_BUTTON_CLASS}>
            {busy ? (
              <>
                {spinner}
                <span>Verifying...</span>
              </>
            ) : (
              <>
                <span>Verify and sign in</span>
                <IconArrowRight className="size-4.5" />
              </>
            )}
          </Button>
          <button type="button" onClick={backToStart} className={LINK_CLASS}>
            Back to sign in
          </button>
        </form>
      </div>
    );
  }

  // ── Emailed code step ────────────────────────────────────
  if (step === "code") {
    return (
      <div className={cn("flex flex-col gap-6", className)} {...props}>
        {header("Check your email", "Enter the 6-digit code we sent you to sign in.")}
        {noticeBlock}
        {banner}
        <form onSubmit={onCode} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="email-code"
              className="text-sm font-medium text-foreground flex items-center gap-1.5"
            >
              <IconKey className="size-3.5 text-muted-foreground" />
              <span>Sign-in code</span>
            </label>
            <Input
              id="email-code"
              autoFocus
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              className={cn(INPUT_CLASS, "tracking-[0.4em] font-mono")}
            />
          </div>
          <Button
            type="submit"
            disabled={busy || code.length !== 6}
            className={PRIMARY_BUTTON_CLASS}
          >
            {busy ? (
              <>
                {spinner}
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Sign in</span>
                <IconArrowRight className="size-4.5" />
              </>
            )}
          </Button>
          <div className="flex items-center justify-between">
            <button
              type="button"
              disabled={busy}
              onClick={() => requestCode()}
              className={LINK_CLASS}
            >
              Resend code
            </button>
            <button type="button" onClick={backToStart} className={LINK_CLASS}>
              Use a different method
            </button>
          </div>
        </form>
      </div>
    );
  }

  // ── Credentials step ─────────────────────────────────────
  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      {header(
        "Welcome back",
        "Log in with your credentials to manage forms and analyze responses.",
      )}
      {banner}

      <form onSubmit={passwordless ? requestCode : onPassword} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="email"
            className="text-sm font-medium text-foreground flex items-center gap-1.5"
          >
            <IconMail className="size-3.5 text-muted-foreground" />
            <span>Email Address</span>
          </label>
          <Input
            id="email"
            type="email"
            autoComplete="username"
            placeholder="name@company.com"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrorBanner(null);
            }}
            className={INPUT_CLASS}
          />
        </div>

        {!passwordless && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="password"
                className="text-sm font-medium text-foreground flex items-center gap-1.5"
              >
                <IconLock className="size-3.5 text-muted-foreground" />
                <span>Password</span>
              </label>
              <Link href="/forgot-password" className={LINK_CLASS}>
                Forgot password?
              </Link>
            </div>
            <PasswordInput
              id="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrorBanner(null);
              }}
              className={INPUT_CLASS}
            />
          </div>
        )}

        <Button
          type="submit"
          disabled={busy || !email || (!passwordless && !password)}
          className={PRIMARY_BUTTON_CLASS}
        >
          {pending === "submit" ? (
            <>
              {spinner}
              <span>{passwordless ? "Sending code..." : "Signing in..."}</span>
            </>
          ) : (
            <>
              <span>{passwordless ? "Email me a code" : "Sign in"}</span>
              <IconArrowRight className="size-4.5" />
            </>
          )}
        </Button>

        <button
          type="button"
          onClick={() => {
            setPasswordless((v) => !v);
            setErrorBanner(null);
          }}
          className={cn(LINK_CLASS, "block mx-auto")}
        >
          {passwordless ? "Use your password instead" : "Email me a sign-in code instead"}
        </button>

        <div className="relative flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          <span>or</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={onGoogle}
          className="w-full h-12 rounded-full border-0 bg-card font-semibold text-sm gap-2 cursor-pointer shadow-none ring-1 ring-border hover:bg-secondary"
        >
          {pending === "google" ? spinner : <IconBrandGoogle className="size-4.5" />}
          <span>{pending === "google" ? "Opening Google..." : "Continue with Google"}</span>
        </Button>

        {/* Switch to Signup */}
        <div className="border-t border-border pt-5 text-center text-sm text-foreground/70">
          <span>Don&apos;t have an account yet? </span>
          <Link
            href="/signup"
            className="font-semibold text-foreground underline decoration-brand decoration-2 underline-offset-4 hover:decoration-foreground"
          >
            Create account free →
          </Link>
        </div>
      </form>
    </div>
  );
}
