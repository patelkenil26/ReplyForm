"use client";

import { Feature } from "~/components/common/feature";

import { useState } from "react";
import { IconCheck, IconCopy } from "@tabler/icons-react";
import { toast } from "sonner";
import { CtaSection } from "~/components/landing/cta-section";
import {
  ButtonLink,
  CONTAINER,
  Marker,
  PageHero,
  SectionHeading,
} from "~/components/marketing/primitives";
import { useUser } from "~/hooks/api/auth";
import { cn } from "~/lib/utils";

const FORM_URL = "https://replyform.kenilpatel.in/form/YOUR_FORM_ID";
const SCRIPT_URL = "https://replyform.kenilpatel.in/embed.js";

const EMBEDS = [
  {
    id: "inline",
    label: "Inline",
    text: "The form sits inside your page and grows to fit its content.",
    code: `<iframe
  src="${FORM_URL}"
  width="100%"
  height="600"
  style="border: none"
></iframe>
<script src="${SCRIPT_URL}" async></script>`,
  },
  {
    id: "popup",
    label: "Popup",
    text: "Any button of yours opens the form in a modal.",
    code: `<button data-replyform-popup="${FORM_URL}">
  Open form
</button>
<script src="${SCRIPT_URL}" async></script>`,
  },
  {
    id: "float",
    label: "Floating button",
    text: "A button in the corner of every page that opens the form.",
    code: `<script
  src="${SCRIPT_URL}"
  data-replyform-float="${FORM_URL}"
  async
></script>`,
  },
];

const WAYS = [
  ["Direct link", "Paste it into email, chat or a social bio. Choose a readable custom address."],
  ["QR code", "Download PNG or SVG for posters, table cards and slides."],
  ["Website embed", "Works anywhere you can paste HTML, including React, Webflow and WordPress."],
  ["CSV export", "Open your responses in Excel or Google Sheets."],
  ["JSON export", "Take the same data into your own scripts and tools."],
];

export function IntegrationsView() {
  const { user } = useUser();
  const [active, setActive] = useState("inline");
  const [copied, setCopied] = useState(false);
  const embed = EMBEDS.find((e) => e.id === active)!;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(embed.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy. Select the code and copy it by hand.");
    }
  };

  return (
    <div>
      <PageHero
        eyebrow="Integrations"
        title={
          <>
            Put your form <Marker>anywhere.</Marker>
          </>
        }
        lead="Share a link, print a code or paste a snippet into your site. Your data leaves as CSV or JSON."
      >
        <Feature name="signups" always={Boolean(user)}>
          <ButtonLink href={user ? "/dashboard" : "/signup"} tone="yellow" arrow>
            {user ? "Open your dashboard" : "Start free"}
          </ButtonLink>
        </Feature>
      </PageHero>

      <section className="ink-section py-24 md:py-28">
        <div className={cn(CONTAINER, "grid gap-12 lg:grid-cols-[1fr_1.4fr]")}>
          <div className="min-w-0">
            <SectionHeading eyebrow="Embed" title="Three ways onto your site." />
            <div role="tablist" className="mt-10 flex flex-wrap gap-2">
              {EMBEDS.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  role="tab"
                  aria-selected={e.id === active}
                  onClick={() => {
                    setActive(e.id);
                    setCopied(false);
                  }}
                  className={cn(
                    "cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold transition-colors",
                    e.id === active
                      ? "bg-brand text-brand-ink"
                      : "border border-white/20 hover:border-white",
                  )}
                >
                  {e.label}
                </button>
              ))}
            </div>
            <p className="mt-6 leading-relaxed text-white/65">{embed.text}</p>
          </div>

          <div className="min-w-0 overflow-hidden rounded-3xl border border-white/12 bg-black/40">
            <div className="flex items-center justify-between border-b border-white/12 px-5 py-3">
              <span className="text-sm text-white/50">HTML</span>
              <button
                type="button"
                onClick={copy}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-black"
              >
                {copied ? <IconCheck className="size-3.5" /> : <IconCopy className="size-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <pre className="min-h-[240px] overflow-x-auto p-6 font-mono text-sm leading-7 text-brand">
              <code>{embed.code}</code>
            </pre>
          </div>
        </div>
      </section>

      <section className="py-24 md:py-32">
        <div className={CONTAINER}>
          <SectionHeading eyebrow="Share and export" title="In and out, without lock-in." />
          <ul className="mt-14 border-t border-foreground">
            {WAYS.map(([title, text]) => (
              <li
                key={title}
                className="reveal grid gap-2 border-b border-border px-2 py-7 transition-colors hover:bg-brand md:grid-cols-[1fr_1.5fr] md:items-center"
              >
                <h3 className="text-2xl font-semibold sm:text-3xl">{title}</h3>
                <p className="text-foreground/75">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaSection />
    </div>
  );
}
