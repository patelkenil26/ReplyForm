"use client";

import { useState } from "react";
import { IconCheck } from "@tabler/icons-react";
import { CtaSection } from "~/components/landing/cta-section";
import { Accordion } from "~/components/marketing/accordion";
import {
  ButtonLink,
  CONTAINER,
  Marker,
  PageHero,
  SectionHeading,
} from "~/components/marketing/primitives";
import { cn } from "~/lib/utils";

const FAQS = [
  {
    q: "Do respondents need a ReplyForm account?",
    a: "No. Anyone with your link can fill in and submit the form on desktop or mobile.",
  },
  {
    q: "What does ReplyForm cost today?",
    a: "Starter is free while ReplyForm is in beta. Pro Creator and Agency are not on sale yet.",
  },
  {
    q: "Will I be able to change plans later?",
    a: "Yes. When paid plans launch you will be able to upgrade or downgrade from your account settings.",
  },
  {
    q: "What happens at the Starter response limit?",
    a: "Your responses are never deleted. Starter includes 250 responses in each 30-day cycle.",
  },
];

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    audience: "For personal projects and trying things out.",
    monthly: 0,
    yearly: 0,
    features: [
      "Up to 14 active forms",
      "250 responses a month",
      "All 14 question types",
      "Link, QR code and embeds",
      "CSV and JSON export",
    ],
  },
  {
    id: "pro",
    name: "Pro Creator",
    audience: "For founders and marketers collecting leads.",
    monthly: 1499,
    yearly: 1199,
    features: [
      "Everything in Starter",
      "Unlimited active forms",
      "10,000 responses a month",
      "Email notifications (planned)",
      "Priority support",
    ],
  },
  {
    id: "agency",
    name: "Agency",
    audience: "For teams running forms at volume.",
    monthly: 3999,
    yearly: 3199,
    features: [
      "Everything in Pro",
      "100,000 responses a month",
      "Webhooks (planned)",
      "Remove the ReplyForm badge",
    ],
  },
];

const VOLUMES = [
  { label: "500", typeform: 2400, plan: 0 },
  { label: "2,500", typeform: 4900, plan: 1 },
  { label: "10,000", typeform: 8200, plan: 1 },
  { label: "50,000", typeform: 20500, plan: 2 },
  { label: "100,000", typeform: 41000, plan: 2 },
];

const MATRIX: [string, string, string, string][] = [
  ["Active forms", "14", "Unlimited", "Unlimited"],
  ["Responses a month", "250", "10,000", "100,000"],
  ["Custom form link", "Yes", "Yes", "Yes"],
  ["Password protection", "Yes", "Yes", "Yes"],
  ["Close date and response cap", "Yes", "Yes", "Yes"],
  ["QR code (PNG and SVG)", "Yes", "Yes", "Yes"],
];

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export function PricingView() {
  const [yearly, setYearly] = useState(true);
  const [volume, setVolume] = useState(2);

  const tier = VOLUMES[volume]!;
  const plan = PLANS[tier.plan]!;
  const planPrice = yearly ? plan.yearly : plan.monthly;
  const savings = (tier.typeform - planPrice) * 12;

  return (
    <div>
      <PageHero
        eyebrow="Pricing"
        title={
          <>
            Free today. <Marker>Fair later.</Marker>
          </>
        }
        lead="Start on Starter at no cost during the beta. Paid plans are coming, priced in rupees with no per-seat fees."
      >
        <div
          role="group"
          aria-label="Billing period"
          className="flex rounded-full bg-secondary p-1"
        >
          {[false, true].map((isYearly) => (
            <button
              key={String(isYearly)}
              type="button"
              aria-pressed={yearly === isYearly}
              onClick={() => setYearly(isYearly)}
              className={cn(
                "cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold transition-colors",
                yearly === isYearly ? "bg-foreground text-background" : "text-foreground/65",
              )}
            >
              {isYearly ? "Yearly · save 20%" : "Monthly"}
            </button>
          ))}
        </div>
      </PageHero>

      <section className="py-20 md:py-24">
        <div className={cn(CONTAINER, "grid items-center gap-5 lg:grid-cols-3 lg:gap-0")}>
          {PLANS.map((p) => {
            const featured = p.id === "pro";
            const free = p.id === "starter";
            return (
              <article
                key={p.id}
                className={cn(
                  "p-8 sm:p-10",
                  featured
                    ? "ink-section rounded-[2rem] lg:py-14"
                    : "rounded-[2rem] border border-border bg-white",
                  p.id === "starter" && "lg:rounded-r-none lg:border-r-0",
                  p.id === "agency" && "lg:rounded-l-none lg:border-l-0",
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-2xl font-semibold">{p.name}</h2>
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-bold",
                      free ? "bg-brand text-brand-ink" : "border border-current/25",
                    )}
                  >
                    {free ? "Available now" : "Coming soon"}
                  </span>
                </div>
                <p className="mt-2 text-sm opacity-65">{p.audience}</p>
                <p className="mt-8">
                  <span
                    className={cn(
                      "text-6xl font-semibold tracking-tight tabular-nums",
                      featured && "text-brand",
                    )}
                  >
                    {inr(yearly ? p.yearly : p.monthly)}
                  </span>
                  <span className="ml-2 text-sm opacity-60">/ month</span>
                </p>
                <p className="mt-2 text-xs opacity-55">
                  {free
                    ? "Free during beta"
                    : yearly
                      ? `Billed ${inr(p.yearly * 12)} a year`
                      : "Billed monthly"}
                </p>
                <ul className="mt-8 space-y-3 border-t border-current/15 pt-8 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-3">
                      <IconCheck className={cn("size-5 shrink-0", featured && "text-brand")} />
                      {f}
                    </li>
                  ))}
                </ul>
                {free ? (
                  <ButtonLink href="/forms" arrow className="mt-10 w-full">
                    Start free
                  </ButtonLink>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="mt-10 h-12 w-full cursor-not-allowed rounded-full border border-current/25 text-sm font-semibold opacity-60"
                  >
                    Not on sale yet
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section className="bg-brand py-20 text-brand-ink md:py-28">
        <div className={cn(CONTAINER, "grid gap-12 lg:grid-cols-2 lg:items-center")}>
          <div>
            <SectionHeading title="How many responses a month?" />
            <input
              type="range"
              min={0}
              max={VOLUMES.length - 1}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Monthly responses"
              aria-valuetext={`${tier.label} responses`}
              className="mt-10 w-full cursor-pointer accent-[#12100b]"
            />
            <div className="mt-3 flex justify-between text-xs font-semibold">
              {VOLUMES.map((v) => (
                <span key={v.label}>{v.label}</span>
              ))}
            </div>
          </div>
          <div className="lg:text-right" aria-live="polite">
            <p className="font-semibold">
              Estimated saving with {plan.name} compared with Typeform
            </p>
            <p className="mt-2 text-6xl font-bold tracking-tighter tabular-nums sm:text-8xl">
              {inr(savings)}
            </p>
            <p className="mt-2 text-sm">
              a year · estimate based on {inr(tier.typeform)} a month for Typeform
            </p>
          </div>
        </div>
      </section>

      <section className="py-24 md:py-28">
        <div className={CONTAINER}>
          <SectionHeading eyebrow="Compare" title="Side by side." />
          <div className="mt-10 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left">
              <thead>
                <tr className="border-b-2 border-foreground">
                  <th className="w-2/5 py-4 font-semibold">Feature</th>
                  {PLANS.map((p) => (
                    <th key={p.id} className="py-4 text-center font-semibold">
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MATRIX.map(([label, ...cells]) => (
                  <tr key={label} className="border-b border-border hover:bg-secondary">
                    <td className="py-4 font-medium">{label}</td>
                    {cells.map((c, i) => (
                      <td key={i} className="py-4 text-center text-sm">
                        {c === "Yes" ? (
                          <IconCheck aria-label="Included" className="mx-auto size-5" />
                        ) : (
                          c
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="border-t border-border py-24 md:py-28">
        <div className={cn(CONTAINER, "grid gap-12 lg:grid-cols-[1fr_1.5fr]")}>
          <SectionHeading className="lg:self-start" eyebrow="FAQ" title="About pricing." />
          <Accordion items={FAQS} />
        </div>
      </section>

      <CtaSection />
    </div>
  );
}
