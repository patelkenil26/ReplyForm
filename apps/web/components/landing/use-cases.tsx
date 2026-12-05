"use client";

import { Feature } from "~/components/common/feature";

import { useState } from "react";
import { IconCheck } from "@tabler/icons-react";
import { ButtonLink, CONTAINER, SectionHeading } from "~/components/marketing/primitives";
import { cn } from "~/lib/utils";

const CASES = [
  {
    tab: "Leads",
    title: "Qualify interest without a wall of fields.",
    points: [
      "Email, phone and website questions with validation",
      "Your own thank-you screen and redirect",
      "Embed on your landing page",
    ],
    questions: [
      "What is your work email?",
      "What are you trying to solve?",
      "How big is your team?",
    ],
  },
  {
    tab: "Events",
    title: "Take RSVPs and close when you are full.",
    points: [
      "Response limit closes the form for you",
      "Set a closing date",
      "Print a QR code for posters and tables",
    ],
    questions: ["Will you attend?", "Which session do you prefer?", "Any dietary needs?"],
  },
  {
    tab: "Feedback",
    title: "Ask while the experience is still fresh.",
    points: [
      "Star ratings and single choice",
      "Password-protect private rounds",
      "Export to CSV for your report",
    ],
    questions: ["How was your experience?", "What did you like most?", "What should we fix first?"],
  },
  {
    tab: "Hiring",
    title: "Collect applications that are easy to compare.",
    points: [
      "Portfolio and profile links",
      "Search and filter every response",
      "Candidates need no account",
    ],
    questions: [
      "Which role are you applying for?",
      "Share your portfolio link",
      "When can you start?",
    ],
  },
];

export function UseCasesSection() {
  const [index, setIndex] = useState(0);
  const current = CASES[index]!;

  return (
    <section id="use-cases" className="bg-brand py-24 text-brand-ink md:py-32">
      <div className={CONTAINER}>
        <SectionHeading title="Made for the way you collect answers." />
        <div
          role="tablist"
          className="mt-10 flex flex-wrap gap-x-8 gap-y-2 border-b border-brand-ink/20"
        >
          {CASES.map((c, i) => (
            <button
              key={c.tab}
              type="button"
              role="tab"
              aria-selected={i === index}
              onClick={() => setIndex(i)}
              className={cn(
                "-mb-px cursor-pointer border-b-4 pb-3 text-xl font-semibold transition-colors sm:text-2xl",
                i === index
                  ? "border-brand-ink"
                  : "border-transparent opacity-45 hover:opacity-100",
              )}
            >
              {c.tab}
            </button>
          ))}
        </div>

        <div key={index} className="animate-rise mt-12 grid gap-12 lg:grid-cols-2">
          <div>
            <h3 className="text-balance text-3xl font-semibold leading-tight">{current.title}</h3>
            <ul className="mt-7 space-y-3.5">
              {current.points.map((p) => (
                <li key={p} className="flex gap-3 font-medium">
                  <IconCheck className="mt-0.5 size-5 shrink-0" />
                  {p}
                </li>
              ))}
            </ul>
            <Feature name="publicTemplates">
              <ButtonLink href="/templates" arrow className="mt-9">
                Find a template
              </ButtonLink>
            </Feature>
          </div>

          {/* A fanned stack of sample questions */}
          <ol className="space-y-3">
            {current.questions.map((q, i) => (
              <li
                key={q}
                className={cn(
                  "rounded-2xl bg-white p-5 shadow-[0_18px_40px_-24px_rgba(18,16,11,0.6)] transition-transform hover:rotate-0",
                  ["-rotate-2", "rotate-1 sm:ml-8", "-rotate-1 sm:ml-3"][i],
                )}
              >
                <span className="text-xs font-bold text-muted-foreground">Question {i + 1}</span>
                <p className="mt-1 text-lg font-semibold text-foreground">{q}</p>
                <span className="mt-4 block h-px bg-border" />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
