import { Feature } from "~/components/common/feature";
import Link from "next/link";
import { IconArrowLeft } from "@tabler/icons-react";
import { ReplyFormLogo } from "~/components/brand/replyform-logo";
import { AuthBrandPanel, type AuthBrandPanelProps } from "~/components/auth/auth-brand-panel";
import { cn } from "~/lib/utils";

interface AuthShellProps extends AuthBrandPanelProps {
  children: React.ReactNode;
  /** Small prompt above the form, e.g. "Remembered it? Sign in". */
  switchPrompt?: { text: string; label: string; href: string };
  /** On sign in and sign up: shows the two-way switch with this side selected. */
  tab?: "login" | "signup";
  /** Carried across the switch so people still land where they were going. */
  redirectUrl?: string;
}

const TABS = [
  { id: "login", href: "/login", label: "Sign in" },
  { id: "signup", href: "/signup", label: "Create account" },
] as const;

/** Two-column frame shared by sign in, sign up, forgot / reset password and verify email. */
export function AuthShell({
  children,
  switchPrompt,
  tab,
  redirectUrl,
  headline,
  subtitle,
}: AuthShellProps) {
  const query =
    redirectUrl && redirectUrl !== "/dashboard"
      ? `?redirect=${encodeURIComponent(redirectUrl)}`
      : "";

  return (
    <div className="grid min-h-screen w-full lg:h-dvh lg:min-h-0 lg:grid-cols-2 lg:overflow-hidden">
      <div className="hidden lg:block">
        <div className="h-dvh">
          <AuthBrandPanel headline={headline} subtitle={subtitle} />
        </div>
      </div>

      <main className="auth-column relative isolate flex min-w-0 flex-col px-5 py-6 sm:px-10 lg:min-h-0 lg:overflow-y-auto">
        <div aria-hidden className="dot-grid absolute inset-0 -z-10" />
        <div className="flex items-center justify-between gap-3 lg:absolute lg:right-10 lg:top-4">
          <Link href="/" className="inline-flex items-center gap-2 lg:invisible">
            <ReplyFormLogo size={28} priority />
            <span className="font-semibold">ReplyForm</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
          >
            <IconArrowLeft className="size-4" />
            Back to website
          </Link>
        </div>

        <div className="auth-body animate-rise mx-auto my-auto w-full max-w-sm py-10 lg:py-6">
          <Feature name="signups">
            {tab && (
              <nav
                aria-label="Account"
                className="mb-9 grid grid-cols-2 rounded-full bg-secondary p-1"
              >
                {TABS.map((t) => (
                  <Link
                    key={t.id}
                    href={`${t.href}${query}`}
                    aria-current={t.id === tab ? "page" : undefined}
                    className={cn(
                      "rounded-full py-2.5 text-center text-sm font-semibold transition-colors",
                      t.id === tab
                        ? "bg-foreground text-background"
                        : "text-foreground/65 hover:text-foreground",
                    )}
                  >
                    {t.label}
                  </Link>
                ))}
              </nav>
            )}
          </Feature>
          {switchPrompt && (
            <p className="mb-8 text-sm text-foreground/70">
              {switchPrompt.text}{" "}
              <Link
                href={switchPrompt.href}
                className="font-semibold text-foreground underline decoration-brand decoration-2 underline-offset-4"
              >
                {switchPrompt.label}
              </Link>
            </p>
          )}
          {children}
        </div>

        <p className="auth-legal text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} ReplyForm ·{" "}
          <Link href="/terms" className="hover:text-foreground">
            Terms
          </Link>{" "}
          ·{" "}
          <Link href="/privacy" className="hover:text-foreground">
            Privacy
          </Link>
        </p>
      </main>
    </div>
  );
}
