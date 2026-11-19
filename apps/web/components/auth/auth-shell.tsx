import Link from "next/link";
import { IconArrowLeft, IconShieldCheck } from "@tabler/icons-react";
import { ChaiFormLogo } from "~/components/brand/chaiform-logo";
import { AuthBrandPanel, type AuthBrandPanelProps } from "~/components/auth/auth-brand-panel";

interface AuthShellProps extends AuthBrandPanelProps {
  children: React.ReactNode;
  /** Small prompt in the top-right, e.g. "New to ChaiForm? Sign up free". */
  switchPrompt?: { text: string; label: string; href: string };
}

/** Two-column frame shared by sign in, sign up, forgot / reset password and verify email. */
export function AuthShell({ children, switchPrompt, headline, subtitle }: AuthShellProps) {
  return (
    <div className="grid min-h-screen w-full lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <div className="hidden p-3 lg:block">
        <div className="sticky top-3 h-[calc(100vh-1.5rem)]">
          <AuthBrandPanel headline={headline} subtitle={subtitle} />
        </div>
      </div>

      <div className="flex min-h-screen flex-col px-5 py-5 sm:px-10 lg:min-h-0 lg:px-14">
        <div className="mx-auto flex w-full max-w-md items-center justify-between gap-3">
          <Link href="/" className="inline-flex items-center gap-2 lg:invisible">
            <ChaiFormLogo size={28} priority />
            <span className="text-base font-semibold tracking-tight">ChaiForm</span>
          </Link>
          <div className="flex items-center gap-2 text-sm">
            {switchPrompt && (
              <span className="hidden text-foreground/70 sm:inline">
                {switchPrompt.text}{" "}
                <Link
                  href={switchPrompt.href}
                  className="font-semibold text-foreground underline decoration-brand decoration-2 underline-offset-4"
                >
                  {switchPrompt.label}
                </Link>
              </span>
            )}
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-secondary/70"
            >
              <IconArrowLeft className="size-3.5" />
              Website
            </Link>
          </div>
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-10">{children}</div>

        <div className="mx-auto w-full max-w-md text-center text-xs text-muted-foreground">
          <p className="inline-flex items-center gap-1.5">
            <IconShieldCheck className="size-3.5 text-emerald-600" />
            Encrypted in transit · We never sell your data
          </p>
          <p className="mt-1">© {new Date().getFullYear()} ChaiForm</p>
        </div>
      </div>
    </div>
  );
}
