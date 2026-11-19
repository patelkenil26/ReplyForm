"use client";

import Link from "next/link";
import { IconArrowRight, IconCheck } from "@tabler/icons-react";
import { IntegrationsSection } from "~/components/landing/integrations-section";
import { CtaSection } from "~/components/landing/cta-section";
import {
  CardSheet,
  Chip,
  Marker,
  PageHero,
  SectionHeading,
  WhiteCard,
} from "~/components/marketing/primitives";
import { useUser } from "~/hooks/api/auth";

const QUICKSTART = [
  {
    title: "Grab your 1-line embed",
    desc: "Choose between a React/Next.js component, an HTML iframe, or a Webflow script block.",
    chip: "React · iframe · Webflow",
  },
  {
    title: "Paste into your page",
    desc: "No custom CSS overrides required. The form automatically adopts your responsive viewport.",
    chip: "Responsive by default",
  },
  {
    title: "Listen to live webhooks",
    desc: "Point your HTTP endpoint to receive JSON payloads the moment answers are submitted.",
    chip: "JSON payloads",
  },
];

export function IntegrationsView() {
  const { user } = useUser();
  const ctaHref = user ? "/dashboard" : "/signup";

  return (
    <div>
      <PageHero
        eyebrow="Integrations"
        title={
          <>
            Connect ChaiForm to your website, <Marker>CRM &amp; database.</Marker>
          </>
        }
        lead="Embed conversational forms anywhere with a 1-line snippet. Stream responses into Google Sheets, Slack, or your own webhook endpoints."
      >
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href={ctaHref}
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-7 text-sm font-semibold text-background transition-transform hover:scale-[1.02] active:scale-[0.99]"
          >
            {user ? "Open your dashboard" : "Start embedding free"}
            <IconArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/templates"
            className="inline-flex h-12 items-center rounded-full bg-white/80 px-6 text-sm font-medium text-foreground transition-colors hover:bg-white"
          >
            Explore templates
          </Link>
        </div>
      </PageHero>

      <IntegrationsSection />

      {/* Quickstart */}
      <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Quickstart"
          title="Up and running in under 60 seconds"
          lead="Three steps from a published form to live data in your stack."
        />
        <CardSheet className="mt-12">
          <ol className="grid gap-3 md:grid-cols-3">
            {QUICKSTART.map((qs, i) => (
              <WhiteCard key={qs.title} className="flex flex-col">
                <span className="flex size-11 items-center justify-center rounded-xl bg-brand text-lg font-semibold text-brand-ink">
                  {i + 1}
                </span>
                <h3 className="mt-5 text-xl font-semibold">{qs.title}</h3>
                <p className="mt-2 leading-relaxed text-foreground/70">{qs.desc}</p>
                <div className="mt-auto flex items-center gap-2 pt-6">
                  <Chip>
                    <IconCheck className="size-3.5 text-emerald-600" />
                    {qs.chip}
                  </Chip>
                </div>
              </WhiteCard>
            ))}
          </ol>
        </CardSheet>
      </section>

      <CtaSection />
    </div>
  );
}
