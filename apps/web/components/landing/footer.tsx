"use client";

import Link from "next/link";
import { IconMail } from "@tabler/icons-react";
import { ChaiFormLogo } from "~/components/brand/chaiform-logo";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Live demo", href: "/#live-demo" },
      { label: "Features", href: "/features" },
      { label: "Integrations", href: "/integrations" },
      { label: "Templates", href: "/templates" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Help & FAQs", href: "/#faq" },
      { label: "GitHub", href: "https://github.com/KenilPatel/chaiform", external: true },
      { label: "Contact support", href: "mailto:support@chaiform.kenilpatel.in", mail: true },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms of service", href: "/terms" },
      { label: "Sign in", href: "/login" },
      { label: "Create free account", href: "/signup", strong: true },
    ],
  },
] as const;

export function LandingFooter() {
  return (
    <footer className="mt-8 px-3 pb-3 sm:px-4 sm:pb-4">
      <div className="mx-auto max-w-7xl rounded-[2rem] bg-secondary p-3">
        <div className="rounded-3xl bg-card px-6 pb-8 pt-12 sm:px-10">
          <div className="grid grid-cols-2 gap-10 md:grid-cols-5">
            <div className="col-span-2 space-y-4">
              <Link href="/" className="inline-flex items-center gap-2.5">
                <ChaiFormLogo size={30} />
                <span className="text-lg font-semibold tracking-tight">ChaiForm</span>
              </Link>
              <p className="max-w-sm text-sm leading-relaxed text-foreground/70">
                A friendly form builder. Create forms with drag and drop, share them by link, QR
                code or embed, and review every response in one place.
              </p>
              <p className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-foreground/80">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Free to start · No credit card needed
              </p>
            </div>

            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h4 className="mb-3 text-sm font-semibold">{col.title}</h4>
                <ul className="space-y-2.5 text-sm">
                  {col.links.map((l) => {
                    const cls =
                      "strong" in l && l.strong
                        ? "font-semibold text-foreground underline decoration-brand decoration-2 underline-offset-4"
                        : "text-foreground/70 transition-colors hover:text-foreground";
                    return (
                      <li key={l.label}>
                        {"external" in l || "mail" in l ? (
                          <a
                            href={l.href}
                            {...("external" in l
                              ? { target: "_blank", rel: "noopener noreferrer" }
                              : {})}
                            className={`${cls} inline-flex items-center gap-1.5`}
                          >
                            {"mail" in l && <IconMail className="size-3.5" />}
                            {l.label}
                          </a>
                        ) : (
                          <Link href={l.href} className={cls}>
                            {l.label}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
            <p>© {new Date().getFullYear()} ChaiForm. Forms people love to fill in.</p>
            <a
              href="mailto:support@chaiform.kenilpatel.in"
              className="transition-colors hover:text-foreground"
            >
              support@chaiform.kenilpatel.in
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
