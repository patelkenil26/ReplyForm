import { LandingNavbar } from "~/components/landing/navbar";
import { LandingFooter } from "~/components/landing/footer";
import { landingTheme } from "~/config/landing-theme";

/**
 * Shared shell for every public marketing page (home, features, pricing, templates, integrations,
 * privacy, terms). The "golden" palette is scoped here, so the dashboard and auth pages keep their
 * own look. Marketing is always light (see the `dark:` scoping in globals.css).
 */
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      data-palette="golden"
      className={`flex min-h-screen flex-col bg-background text-foreground ${landingTheme.selection}`}
    >
      <LandingNavbar />
      <main className="flex-1">{children}</main>
      <LandingFooter />
    </div>
  );
}
