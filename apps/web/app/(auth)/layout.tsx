import { landingTheme } from "~/config/landing-theme";

/** Auth pages share the marketing "golden" theme (always light). */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      data-palette="golden"
      className={`min-h-screen bg-background text-foreground ${landingTheme.selection}`}
    >
      {children}
    </div>
  );
}
