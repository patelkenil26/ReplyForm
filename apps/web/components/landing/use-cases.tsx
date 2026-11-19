"use client";

import { useState } from "react";
import Link from "next/link";
import {
  IconArrowRight,
  IconBriefcase,
  IconCheck,
  IconCornerDownLeft,
  IconMessageHeart,
  IconQrcode,
  IconShieldCheck,
  IconStarFilled,
  IconTargetArrow,
  IconTicket,
  IconUpload,
} from "@tabler/icons-react";
import { cn } from "~/lib/utils";
import { Chip, IconTile, SectionHeading } from "~/components/marketing/primitives";

type PersonaKey = "leads" | "events" | "feedback" | "hiring";

interface PersonaData {
  id: PersonaKey;
  icon: typeof IconTargetArrow;
  tag: string;
  title: string;
  headline: string;
  description: string;
  features: string[];
  templateHref: string;
  templateLabel: string;
}

const PERSONAS: PersonaData[] = [
  {
    id: "leads",
    icon: IconTargetArrow,
    tag: "For marketers & growth",
    title: "Lead gen & waitlists",
    headline: "Replace clunky static lead capture with conversational qualification.",
    description:
      "Qualify high-intent prospects one question at a time. Verified emails stream directly into your CRM or spreadsheet.",
    features: [
      "Custom branded thank-you redirects",
      "Instant email alerts on high-score leads",
      "One-click embed on Webflow, Framer, and Next.js",
    ],
    templateHref: "/templates",
    templateLabel: "Browse lead gen templates",
  },
  {
    id: "events",
    icon: IconTicket,
    tag: "For event organizers",
    title: "Event RSVPs & tickets",
    headline: "Distribute forms via instant links and 1024px print-ready QR codes.",
    description:
      "Cap registrations automatically when capacity is reached. Print designer QR codes on table cards, badges, or venue flyers.",
    features: [
      "Print-ready vector QR codes with brand themes",
      "Hard response limits (auto-close at capacity)",
      "Mobile-optimized phone check-in experience",
    ],
    templateHref: "/templates",
    templateLabel: "Browse event RSVP templates",
  },
  {
    id: "feedback",
    icon: IconMessageHeart,
    tag: "For product & support",
    title: "Customer sentiment & CSAT",
    headline: "Uncover real customer pain points with frictionless rating flows.",
    description:
      "Gather candid product feedback respondents actually finish. 5-star rating scales and smart single-choice options maximize completion.",
    features: [
      "Visual 5-star rating scales with animated feedback",
      "Password protection for private betas",
      "One-click CSV export",
    ],
    templateHref: "/templates",
    templateLabel: "Browse feedback templates",
  },
  {
    id: "hiring",
    icon: IconBriefcase,
    tag: "For people ops & HR",
    title: "Candidate & job intake",
    headline: "Screen candidates without intimidating multi-page application portals.",
    description:
      "Collect resume uploads, portfolio URLs, and compensation expectations in one modern flow that works beautifully on mobile devices.",
    features: [
      "Validated portfolio URL and file upload inputs",
      "Centralized response hub with search and filters",
      "Clean mobile candidate experience with zero login needed",
    ],
    templateHref: "/templates",
    templateLabel: "Browse hiring templates",
  },
];

export function UseCasesSection() {
  const [activePersona, setActivePersona] = useState<PersonaKey>("leads");

  // Interactive micro-simulation state for each persona
  const [leadEmail, setLeadEmail] = useState("");
  const [eventTickets, setEventTickets] = useState(2);
  const [feedbackRating, setFeedbackRating] = useState(5);

  const current = PERSONAS.find((p) => p.id === activePersona) ?? PERSONAS[0]!;

  return (
    <section id="use-cases" className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Use cases"
          title="Built for how you collect data."
          lead="Whether you are qualifying inbound leads, running event check-ins, or measuring customer sentiment, ChaiForm adapts."
        />

        {/* Persona tabs */}
        <div className="mt-12 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {PERSONAS.map((p) => {
            const isActive = activePersona === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setActivePersona(p.id)}
                aria-pressed={isActive}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-2xl p-3 text-left transition-colors sm:p-4",
                  isActive ? "bg-foreground text-background" : "bg-secondary hover:bg-secondary/70",
                )}
              >
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-lg",
                    isActive ? "bg-brand text-brand-ink" : "bg-card text-foreground",
                  )}
                >
                  <p.icon className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{p.title}</span>
                  <span
                    className={cn(
                      "block truncate text-xs",
                      isActive ? "text-background/65" : "text-muted-foreground",
                    )}
                  >
                    {p.tag}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Stage */}
        <div className="mt-3 grid items-stretch gap-3 rounded-[2rem] bg-secondary p-3 lg:grid-cols-12">
          <div className="flex flex-col rounded-3xl bg-card p-6 sm:p-8 lg:col-span-5">
            <Chip className="self-start">
              <current.icon className="size-3.5" />
              {current.tag}
            </Chip>
            <h3 className="mt-5 text-balance text-2xl font-semibold leading-snug sm:text-3xl">
              {current.headline}
            </h3>
            <p className="mt-3 leading-relaxed text-foreground/70">{current.description}</p>

            <ul className="mt-6 space-y-3 border-t border-border pt-6">
              {current.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5 text-sm">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand text-brand-ink">
                    <IconCheck className="size-3 stroke-[3]" />
                  </span>
                  <span className="text-foreground/80">{feat}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-8">
              <Link
                href={current.templateHref}
                className="group inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-semibold text-background transition-transform hover:scale-[1.02]"
              >
                {current.templateLabel}
                <IconArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          {/* Simulator on a gold panel */}
          <div className="gold-panel flex items-center rounded-3xl p-4 sm:p-8 lg:col-span-7">
            <div className="flex min-h-[340px] w-full flex-col justify-between rounded-2xl bg-card p-5 shadow-[0_30px_60px_-30px_rgba(60,40,0,0.45)] sm:p-7">
              <div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <span className="size-1.5 rounded-full bg-emerald-500" />
                    Live preview
                  </span>
                  <span>Question 1 of 3</span>
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div className="h-full w-1/3 rounded-full bg-foreground" />
                </div>
              </div>

              {activePersona === "leads" && (
                <div className="space-y-4 py-6">
                  <div>
                    <h4 className="text-xl font-semibold leading-snug sm:text-2xl">
                      Where should we send your growth playbook?
                    </h4>
                    <p className="mt-1 text-sm text-muted-foreground">
                      We’ll verify your email and send instant access.
                    </p>
                  </div>
                  <div className="relative">
                    <input
                      value={leadEmail}
                      onChange={(e) => setLeadEmail(e.target.value)}
                      placeholder="work.email@company.com"
                      aria-label="Work email"
                      className="h-12 w-full rounded-xl bg-secondary px-4 pr-36 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-foreground"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-700 sm:inline-flex">
                      <IconShieldCheck className="size-3" />
                      Valid format
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-foreground px-5 text-sm font-semibold text-background"
                    >
                      Continue
                      <IconCornerDownLeft className="size-4" />
                    </button>
                    <span className="text-xs text-muted-foreground">
                      press{" "}
                      <kbd className="rounded bg-secondary px-1.5 py-0.5 text-foreground">
                        Enter ↵
                      </kbd>
                    </span>
                  </div>
                </div>
              )}

              {activePersona === "events" && (
                <div className="space-y-4 py-6">
                  <div>
                    <h4 className="text-xl font-semibold leading-snug sm:text-2xl">
                      How many passes for FounderSummit 2026?
                    </h4>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Passes include a QR code badge for mobile venue check-in.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center rounded-full bg-secondary p-1">
                      <button
                        type="button"
                        aria-label="Fewer passes"
                        onClick={() => setEventTickets(Math.max(1, eventTickets - 1))}
                        className="flex size-9 cursor-pointer items-center justify-center rounded-full text-lg font-semibold hover:bg-card"
                      >
                        −
                      </button>
                      <span className="w-10 text-center text-sm font-semibold tabular-nums">
                        {eventTickets}
                      </span>
                      <button
                        type="button"
                        aria-label="More passes"
                        onClick={() => setEventTickets(Math.min(10, eventTickets + 1))}
                        className="flex size-9 cursor-pointer items-center justify-center rounded-full text-lg font-semibold hover:bg-card"
                      >
                        +
                      </button>
                    </div>
                    <Chip className="bg-brand/25 px-3 py-2 text-sm text-foreground">
                      <IconQrcode className="size-4" />
                      QR badge generated
                    </Chip>
                  </div>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <IconCheck className="size-3.5 text-emerald-600" />
                    Hard capacity limit: the form locks when 150 passes are claimed.
                  </p>
                </div>
              )}

              {activePersona === "feedback" && (
                <div className="space-y-4 py-6">
                  <div>
                    <h4 className="text-xl font-semibold leading-snug sm:text-2xl">
                      How intuitive were our API docs?
                    </h4>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Click a star rating or press 1 to 5.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 py-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        aria-label={`${star} star${star > 1 ? "s" : ""}`}
                        onClick={() => setFeedbackRating(star)}
                        className={cn(
                          "cursor-pointer rounded-xl p-2.5 transition-transform hover:scale-110",
                          star <= feedbackRating
                            ? "bg-brand text-brand-ink"
                            : "bg-secondary text-muted-foreground",
                        )}
                      >
                        <IconStarFilled className="size-6 sm:size-7" />
                      </button>
                    ))}
                  </div>
                  <p className="text-sm">
                    <span className="font-semibold">Score: {feedbackRating}.0 / 5.0</span>
                    <span className="text-muted-foreground"> · exportable as CSV</span>
                  </p>
                </div>
              )}

              {activePersona === "hiring" && (
                <div className="space-y-4 py-6">
                  <div>
                    <h4 className="text-xl font-semibold leading-snug sm:text-2xl">
                      Drop your resume or portfolio URL
                    </h4>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Accepts PDF, DOCX, or direct portfolio links.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-dashed border-foreground/25 bg-secondary p-5 text-center">
                    <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-foreground text-brand">
                      <IconUpload className="size-5" />
                    </span>
                    <p className="mt-2 text-sm font-semibold">
                      sarah_patel_fullstack_cv.pdf{" "}
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        (1.4 MB) <IconCheck className="size-3.5 stroke-[3]" />
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Click to replace the file or paste a portfolio URL
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
                <span>Press 1-9 or Tab to navigate</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground/70">
                  <IconTile icon={current.icon} className="size-5 rounded-md [&_svg]:size-3" />
                  {current.title}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
