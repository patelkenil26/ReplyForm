"use client";

import { useFeatures } from "~/hooks/api/features";

import Link from "next/link";
import { ReplyFormLogo } from "~/components/brand/replyform-logo";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Live demo", href: "/#demo" },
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
      { label: "GitHub", href: "https://github.com/patelkenil26/ReplyForm", external: true },
      { label: "Contact support", href: "mailto:support@replyform.kenilpatel.in", mail: true },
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
  const isOn = useFeatures();
  const isShown = (href: string) =>
    (href !== "/templates" || isOn("publicTemplates")) && (href !== "/signup" || isOn("signups"));

  return (
    <footer className="ink-section overflow-hidden">
      <div className="mx-auto max-w-6xl px-5 pt-20 sm:px-8">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-5">
          <div className="col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <ReplyFormLogo size={32} />
              <span className="text-lg font-semibold">ReplyForm</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
              Build a form, share it by link, QR code or embed, and read every response in one
              place.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h2 className="mb-4 text-sm font-semibold text-brand">{col.title}</h2>
              <ul className="space-y-3 text-sm">
                {col.links
                  .filter((l) => isShown(l.href))
                  .map((l) => {
                    const cls = "text-white/65 transition-colors hover:text-white";
                    return (
                      <li key={l.label}>
                        {"external" in l || "mail" in l ? (
                          <a
                            href={l.href}
                            {...("external" in l
                              ? { target: "_blank", rel: "noopener noreferrer" }
                              : {})}
                            className={cls}
                          >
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

        <div className="mt-16 flex flex-col justify-between gap-3 border-t border-white/12 py-6 text-xs text-white/50 sm:flex-row">
          <p>© {new Date().getFullYear()} ReplyForm</p>
          <a href="mailto:support@replyform.kenilpatel.in" className="hover:text-white">
            support@replyform.kenilpatel.in
          </a>
        </div>

        <p
          aria-hidden
          className="-mb-[0.22em] select-none text-center text-[19vw] font-bold leading-none tracking-tighter text-gold-shade xl:text-[14rem]"
        >
          ReplyForm
        </p>
      </div>
    </footer>
  );
}
