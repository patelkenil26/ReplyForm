"use client";

import { useState } from "react";
import Link from "next/link";
import {
  IconBolt,
  IconBuildingStore,
  IconCheck,
  IconChevronDown,
  IconClock,
  IconFlame,
  IconLink,
  IconLock,
  IconQrcode,
  IconShieldCheck,
  IconTrendingDown,
  IconX,
} from "@tabler/icons-react";
import { cn } from "~/lib/utils";
import { CtaSection } from "~/components/landing/cta-section";
import {
  CardSheet,
  Chip,
  IconTile,
  Marker,
  PageHero,
  Segmented,
  SectionHeading,
  WhiteCard,
} from "~/components/marketing/primitives";

type PlanId = "starter" | "pro" | "team";
type MatrixTab = "all" | "limits" | "design" | "security";

const FAQS = [
  {
    q: "Do respondents need a ChaiForm account to submit?",
    a: "Never. Respondents fill and submit your forms anonymously on desktop or mobile with zero friction.",
  },
  {
    q: "Can I upgrade or downgrade whenever I want?",
    a: "Yes. Plan adjustments take effect immediately with prorated billing from your account settings.",
  },
  {
    q: "What happens if I hit my response limit on Starter?",
    a: "Your responses are never deleted. When you hit 250 responses, your form rests until your next 30-day reset cycle, or you can instantly upgrade to Pro for 10,000 responses.",
  },
  {
    q: "Which payment options are supported?",
    a: "We accept all major global credit cards (Visa, Mastercard, Amex). For Indian founders choosing INR, we support domestic cards, Netbanking, and instant UPI (GPay, PhonePe, Paytm).",
  },
];

const HIGHLIGHTS = [
  {
    icon: IconLink,
    title: "Custom brand slugs",
    text: "Clean shareable links like /f/founder-q3 rather than long random query strings.",
  },
  {
    icon: IconClock,
    title: "Auto-close & caps",
    text: "Auto-close registrations when 100 entries are hit, or set an automated deadline.",
  },
  {
    icon: IconLock,
    title: "Password protection",
    text: "Secure internal feedback, stakeholder forms, and confidential briefs behind passcodes.",
  },
  {
    icon: IconQrcode,
    title: "Vector QR engine",
    text: "Generate 1024px PNG and print-ready SVG QR codes in 5 curated brand palettes.",
  },
];

function Check({ children, strong }: { children: React.ReactNode; strong?: boolean }) {
  return (
    <li className="flex items-start gap-2.5">
      <IconCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" />
      <span
        className={cn("text-sm", strong ? "font-semibold text-foreground" : "text-foreground/75")}
      >
        {children}
      </span>
    </li>
  );
}

export function PricingView() {
  const [isYearly, setIsYearly] = useState(true);
  const [sliderIndex, setSliderIndex] = useState(2); // default 10,000 responses
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [matrixTab, setMatrixTab] = useState<MatrixTab>("all");

  // Response tiers for the interactive savings calculator (INR)
  const responseTiers = [
    { responses: "500", typeformCostINR: 2400, bestPlan: "starter", chaiformINR: 0 },
    {
      responses: "2,500",
      typeformCostINR: 4900,
      bestPlan: "pro",
      chaiformINR: isYearly ? 1199 : 1499,
    },
    {
      responses: "10,000",
      typeformCostINR: 8200,
      bestPlan: "pro",
      chaiformINR: isYearly ? 1199 : 1499,
    },
    {
      responses: "50,000",
      typeformCostINR: 20500,
      bestPlan: "team",
      chaiformINR: isYearly ? 3199 : 3999,
    },
    {
      responses: "100,000+",
      typeformCostINR: 41000,
      bestPlan: "team",
      chaiformINR: isYearly ? 3199 : 3999,
    },
  ];

  const currentTier = responseTiers[sliderIndex] ?? responseTiers[2]!;
  const monthlySavingsINR = currentTier.typeformCostINR - currentTier.chaiformINR;
  const yearlySavingsINR = monthlySavingsINR * 12;

  const getPrice = (plan: PlanId) => {
    if (plan === "starter") {
      return {
        display: "₹0",
        period: "/ month",
        subtext: "Free in beta • Up to 14 forms included",
      };
    }
    if (plan === "pro") {
      return isYearly
        ? {
            display: "₹1,199",
            period: "/ month",
            subtext: "Billed annually (₹14,388/yr) • Save ₹3,600",
          }
        : { display: "₹1,499", period: "/ month", subtext: "Billed monthly • Launching soon" };
    }
    return isYearly
      ? {
          display: "₹3,199",
          period: "/ month",
          subtext: "Billed annually (₹38,388/yr) • Save ₹9,600",
        }
      : { display: "₹3,999", period: "/ month", subtext: "Billed monthly • Launching soon" };
  };

  const starterPrice = getPrice("starter");
  const proPrice = getPrice("pro");
  const teamPrice = getPrice("team");

  const showLimits = matrixTab === "all" || matrixTab === "limits";
  const showDesign = matrixTab === "all" || matrixTab === "design";
  const showSecurity = matrixTab === "all" || matrixTab === "security";

  const proCell = "bg-brand/15 text-center";
  const yes = <IconCheck className="mx-auto size-4 text-emerald-600" />;
  const no = <IconX className="mx-auto size-4 text-muted-foreground/50" />;

  return (
    <div>
      {/* 1. HERO */}
      <PageHero
        eyebrow="Pricing"
        title={
          <>
            Higher form conversions. <Marker>Flat, honest pricing.</Marker>
          </>
        }
        lead="10,000 monthly verified responses included. No hidden per-seat fees. No artificial question limits."
      >
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Segmented
            value={isYearly ? "yearly" : "monthly"}
            onChange={(v) => setIsYearly(v === "yearly")}
            options={[
              { value: "monthly", label: "Monthly" },
              {
                value: "yearly",
                label: (
                  <>
                    Annual
                    <span className="rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-bold text-brand-ink">
                      -20%
                    </span>
                  </>
                ),
              },
            ]}
          />
          <span className="rounded-full bg-card/80 px-3.5 py-2 text-sm font-medium text-foreground/80">
            Prices in INR (₹) · Beta
          </span>
        </div>
      </PageHero>

      {/* 2. SAVINGS CALCULATOR */}
      <section className="mx-auto mt-16 max-w-4xl px-4 sm:px-6 md:mt-24">
        <CardSheet>
          <WhiteCard className="p-6 sm:p-9">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-sm">
                <h2 className="text-2xl font-semibold leading-tight sm:text-3xl">
                  Select your expected monthly volume
                </h2>
                <p className="mt-2 text-sm text-foreground/70">
                  Compare your actual monthly spend against equivalent Typeform tiers.
                </p>
              </div>

              <div className="w-full shrink-0 rounded-3xl bg-foreground px-7 py-5 text-background md:w-auto">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-background/70">
                  <IconTrendingDown className="size-4 text-brand" />
                  <span>Annual savings</span>
                </div>
                <div className="mt-1 text-4xl font-semibold tabular-nums text-brand">
                  {`₹${yearlySavingsINR.toLocaleString("en-IN")}`}
                  <span className="ml-1 text-sm font-normal text-background/60">/ yr</span>
                </div>
                <span className="mt-0.5 block text-xs text-background/60">
                  vs Typeform (₹{(currentTier.typeformCostINR * 12).toLocaleString("en-IN")}/yr)
                </span>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {responseTiers.map((tier, idx) => {
                const selected = sliderIndex === idx;
                return (
                  <button
                    key={tier.responses}
                    type="button"
                    onClick={() => setSliderIndex(idx)}
                    aria-pressed={selected}
                    className={cn(
                      "cursor-pointer rounded-2xl px-3 py-3.5 text-center transition-colors",
                      selected
                        ? "bg-foreground text-background"
                        : "bg-secondary text-foreground hover:bg-secondary/70",
                    )}
                  >
                    <span className="block text-base font-semibold tabular-nums">
                      {tier.responses}
                    </span>
                    <span
                      className={cn(
                        "mt-0.5 block text-xs",
                        selected ? "text-background/70" : "text-muted-foreground",
                      )}
                    >
                      responses / mo
                    </span>
                    <span
                      className={cn(
                        "mt-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
                        selected ? "bg-brand text-brand-ink" : "bg-card text-muted-foreground",
                      )}
                    >
                      {tier.bestPlan}
                    </span>
                  </button>
                );
              })}
            </div>
          </WhiteCard>
        </CardSheet>
      </section>

      {/* 3. PLANS */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 md:mt-24 lg:px-8">
        <SectionHeading
          eyebrow="Plans"
          title="Start free. Grow when you need to."
          lead="Starter is free in beta. Pro and Agency are launching soon."
          align="center"
        />
        <CardSheet className="mt-12">
          <div className="grid items-stretch gap-3 lg:grid-cols-12">
            {/* Starter */}
            <WhiteCard className="flex flex-col lg:col-span-3">
              <div className="flex items-center gap-3">
                <IconTile icon={IconBolt} />
                <h3 className="text-xl font-semibold">Starter</h3>
                <Chip className="ml-auto">Free</Chip>
              </div>
              <p className="mt-4 min-h-[40px] text-sm text-foreground/70">
                For hobbyists and indie experiments testing conversational flow.
              </p>
              <div className="my-5">
                <span className="text-4xl font-semibold tabular-nums">{starterPrice.display}</span>
                <span className="ml-1 text-sm text-muted-foreground">{starterPrice.period}</span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {starterPrice.subtext}
                </span>
              </div>
              <ul className="space-y-3 border-t border-border pt-5">
                <Check strong>Up to 14 active published forms</Check>
                <Check strong>250 responses / month</Check>
                <Check>All 14 question types</Check>
                <Check>Instant CSV exports</Check>
                <Check>Responsive iframe embed</Check>
              </ul>
              <div className="mt-auto pt-8">
                <Link
                  href="/forms"
                  className="inline-flex h-11 w-full items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background transition-opacity hover:opacity-90"
                >
                  Start free (14 forms)
                </Link>
              </div>
            </WhiteCard>

            {/* Pro (hero card) */}
            <div className="relative flex flex-col rounded-3xl bg-foreground p-7 text-background sm:p-9 lg:col-span-6">
              <span className="absolute right-6 top-6 rounded-full bg-brand px-3 py-1 text-xs font-bold text-brand-ink">
                Coming soon
              </span>
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-xl bg-brand text-brand-ink">
                  <IconFlame className="size-5" />
                </span>
                <div>
                  <h3 className="text-2xl font-semibold">Pro Creator</h3>
                  <span className="text-sm text-background/65">
                    Built for founders, marketers &amp; serious lead capture
                  </span>
                </div>
              </div>

              <div className="my-7 flex flex-wrap items-end justify-between gap-3 rounded-2xl bg-white/[0.07] p-5">
                <div>
                  <div className="flex items-baseline gap-2">
                    {isYearly && (
                      <span className="text-lg tabular-nums text-background/45 line-through">
                        ₹1,499
                      </span>
                    )}
                    <span className="text-4xl font-semibold tabular-nums tracking-tight sm:text-5xl">
                      {proPrice.display}
                    </span>
                    <span className="text-sm text-background/65">{proPrice.period}</span>
                  </div>
                  <span className="mt-1 block text-sm text-brand">{proPrice.subtext}</span>
                </div>
                <div className="text-right">
                  <span className="block text-xs text-background/60">Included capacity</span>
                  <span className="text-base font-semibold text-brand">10,000 responses / mo</span>
                </div>
              </div>

              <ul className="grid gap-3.5 sm:grid-cols-2 [&_svg]:text-brand [&_span]:text-background/85!">
                <Check strong>Unlimited active forms</Check>
                <Check strong>10,000 submissions / month</Check>
                <Check>Custom URL slugs (/f/your-brand)</Check>
                <Check>Password-protected access</Check>
                <Check>Response caps &amp; auto-expiry</Check>
                <Check>Vector SVG QR generator</Check>
                <Check>Real-time email notifications</Check>
                <Check>Priority creator support</Check>
              </ul>

              <div className="mt-auto pt-8">
                <button
                  type="button"
                  disabled
                  className="inline-flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-white/10 text-sm font-semibold text-background/80"
                >
                  <IconLock className="size-4 text-brand" />
                  <span>Coming soon · Beta access active</span>
                </button>
              </div>
            </div>

            {/* Agency */}
            <WhiteCard className="flex flex-col lg:col-span-3">
              <div className="flex items-center gap-3">
                <IconTile icon={IconBuildingStore} />
                <h3 className="text-xl font-semibold">Agency</h3>
                <Chip className="ml-auto">Scale</Chip>
              </div>
              <p className="mt-4 min-h-[40px] text-sm text-foreground/70">
                For marketing agencies &amp; high-volume teams needing 100% white-label.
              </p>
              <div className="my-5">
                <span className="text-4xl font-semibold tabular-nums">{teamPrice.display}</span>
                <span className="ml-1 text-sm text-muted-foreground">{teamPrice.period}</span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {teamPrice.subtext}
                </span>
              </div>
              <ul className="space-y-3 border-t border-border pt-5">
                <Check strong>Everything in Pro</Check>
                <Check strong>100,000 responses / mo</Check>
                <Check>100% white-label (no watermark)</Check>
                <Check>Instant webhooks to APIs</Check>
                <Check>Multi-theme custom palettes</Check>
              </ul>
              <div className="mt-auto pt-8">
                <button
                  type="button"
                  disabled
                  className="inline-flex h-11 w-full cursor-not-allowed items-center justify-center rounded-full bg-secondary text-sm font-semibold text-muted-foreground"
                >
                  Coming soon
                </button>
              </div>
            </WhiteCard>
          </div>
        </CardSheet>

        <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-foreground/75">
          <li className="flex items-center gap-2">
            <IconShieldCheck className="size-4 text-emerald-600" />
            30-day refund guarantee
          </li>
          <li className="flex items-center gap-2">
            <IconCheck className="size-4 text-emerald-600" />
            Cancel anytime
          </li>
          <li className="flex items-center gap-2">
            <IconCheck className="size-4 text-emerald-600" />
            No card required for Starter
          </li>
        </ul>
      </section>

      {/* 4. HIGHLIGHTS */}
      <section className="mx-auto mt-24 max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Built-in"
          title="Built for high conversion & clean workflows"
          lead="Key tools designed to eliminate drop-offs and collect reliable data."
        />
        <CardSheet className="mt-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {HIGHLIGHTS.map((h) => (
              <WhiteCard key={h.title}>
                <IconTile icon={h.icon} />
                <h3 className="mt-5 text-lg font-semibold">{h.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground/70">{h.text}</p>
              </WhiteCard>
            ))}
          </div>
        </CardSheet>
      </section>

      {/* 5. CAPABILITY MATRIX */}
      <section className="mx-auto mt-24 max-w-5xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Compare"
          title="Detailed capability matrix"
          lead="Full breakdown across each subscription tier."
          align="center"
        />
        <div className="mt-8 flex justify-center">
          <Segmented<MatrixTab>
            tone="grey"
            value={matrixTab}
            onChange={setMatrixTab}
            options={[
              { value: "all", label: "All features" },
              { value: "limits", label: "Volume & limits" },
              { value: "design", label: "Branding" },
              { value: "security", label: "Security" },
            ]}
          />
        </div>

        <CardSheet className="mt-8">
          <div className="overflow-hidden rounded-3xl bg-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="w-2/5 p-4 font-semibold sm:p-5">Capability</th>
                    <th className="w-1/5 p-4 text-center font-semibold text-muted-foreground sm:p-5">
                      Starter
                    </th>
                    <th className="w-1/5 bg-brand/25 p-4 text-center font-semibold sm:p-5">
                      Pro Creator
                    </th>
                    <th className="w-1/5 p-4 text-center font-semibold text-muted-foreground sm:p-5">
                      Agency
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {showLimits && (
                    <>
                      <tr>
                        <td className="p-4 font-medium">Active forms</td>
                        <td className="p-4 text-center text-muted-foreground">14 (Beta)</td>
                        <td className={cn("p-4 font-semibold", proCell)}>Unlimited (soon)</td>
                        <td className="p-4 text-center font-semibold">Unlimited (soon)</td>
                      </tr>
                      <tr>
                        <td className="p-4 font-medium">Monthly submissions</td>
                        <td className="p-4 text-center text-muted-foreground">250 / mo</td>
                        <td className={cn("p-4 font-semibold", proCell)}>10,000 / mo</td>
                        <td className="p-4 text-center font-semibold">100,000 / mo</td>
                      </tr>
                    </>
                  )}
                  {showDesign && (
                    <>
                      <tr>
                        <td className="p-4 font-medium">Custom brand URL slug</td>
                        <td className="p-4">{no}</td>
                        <td className={cn("p-4", proCell)}>{yes}</td>
                        <td className="p-4">{yes}</td>
                      </tr>
                      <tr>
                        <td className="p-4 font-medium">White-label (remove ChaiForm badge)</td>
                        <td className="p-4">{no}</td>
                        <td className={cn("p-4", proCell)}>{no}</td>
                        <td className="p-4">{yes}</td>
                      </tr>
                      <tr>
                        <td className="p-4 font-medium">1024px high-res vector QR codes</td>
                        <td className="p-4 text-center text-muted-foreground">Standard</td>
                        <td className={cn("p-4 font-semibold", proCell)}>PNG &amp; SVG</td>
                        <td className="p-4 text-center font-semibold">PNG &amp; SVG</td>
                      </tr>
                    </>
                  )}
                  {showSecurity && (
                    <>
                      <tr>
                        <td className="p-4 font-medium">Password protected forms</td>
                        <td className="p-4">{no}</td>
                        <td className={cn("p-4", proCell)}>{yes}</td>
                        <td className="p-4">{yes}</td>
                      </tr>
                      <tr>
                        <td className="p-4 font-medium">Auto-close expiry &amp; response limits</td>
                        <td className="p-4">{no}</td>
                        <td className={cn("p-4", proCell)}>{yes}</td>
                        <td className="p-4">{yes}</td>
                      </tr>
                    </>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </CardSheet>
      </section>

      {/* 6. FAQ */}
      <section className="mx-auto mt-24 max-w-3xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="FAQ"
          title="Questions about pricing"
          lead="Direct answers to subscription and platform questions."
          align="center"
        />
        <CardSheet className="mt-10 space-y-2">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="overflow-hidden rounded-2xl bg-card">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 p-5 text-left"
                >
                  <span className="font-semibold">{faq.q}</span>
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full transition-colors",
                      isOpen ? "bg-foreground text-background" : "bg-secondary text-foreground",
                    )}
                  >
                    <IconChevronDown
                      className={cn(
                        "size-4 transition-transform duration-200",
                        isOpen && "rotate-180",
                      )}
                    />
                  </span>
                </button>
                {isOpen && (
                  <p className="px-5 pb-5 text-sm leading-relaxed text-foreground/70">{faq.a}</p>
                )}
              </div>
            );
          })}
        </CardSheet>
      </section>

      <div className="mt-8">
        <CtaSection />
      </div>
    </div>
  );
}
