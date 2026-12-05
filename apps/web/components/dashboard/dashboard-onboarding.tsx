"use client";

import { Feature } from "~/components/common/feature";

import Link from "next/link";
import { IconPlus, IconCompass, IconPencil, IconRocket, IconShare3 } from "@tabler/icons-react";
import { Card } from "~/components/ui/card";
import { Button } from "~/components/ui/button";

export interface DashboardOnboardingProps {
  onCreate: (presetTitle?: string) => void;
}

const STEPS = [
  {
    icon: IconPencil,
    title: "Build your form",
    desc: "Add questions one at a time. Start blank or from a template.",
  },
  {
    icon: IconRocket,
    title: "Publish it",
    desc: "Flip the switch to make your form live on its own link.",
  },
  {
    icon: IconShare3,
    title: "Share & collect",
    desc: "Send the link anywhere. Answers show up here in real time.",
  },
];

const QUICK_STARTS = [
  "Customer Feedback & NPS Survey",
  "Lead Generation & Contact Us",
  "Event RSVP & Guest Registration",
];

/**
 * Shown instead of the analytics widgets while the workspace has no forms yet,
 * so a new user sees exactly one thing to do.
 */
export function DashboardOnboarding({ onCreate }: DashboardOnboardingProps) {
  return (
    <Card className="gap-0 overflow-hidden rounded-2xl p-0">
      <div className="flex flex-col gap-5 bg-brand p-6 text-brand-ink sm:p-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
            Create your first form in under a minute
          </h2>
          <p className="mt-1.5 text-sm text-brand-ink/70">
            ReplyForm gets you from an idea to answers in three steps. Here is how it works.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Feature name="formCreation">
            <Button
              onClick={() => onCreate()}
              className="h-11 cursor-pointer gap-1.5 rounded-full bg-[#12100b] px-6 text-sm text-white hover:bg-[#12100b]/85"
            >
              <IconPlus className="size-4" />
              Create blank form
            </Button>
          </Feature>
          <Feature name="publicTemplates">
            <Button
              asChild
              variant="outline"
              className="h-11 gap-1.5 rounded-full border-[#12100b]/20 bg-white px-5 text-sm text-[#12100b] hover:bg-white/80 hover:text-[#12100b] dark:bg-white dark:hover:bg-white/80"
            >
              <Link href="/explore">
                <IconCompass className="size-4" />
                Browse templates
              </Link>
            </Button>
          </Feature>
        </div>
      </div>

      <ol className="grid grid-cols-1 divide-y divide-border/60 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {STEPS.map((step, i) => (
          <li key={step.title} className="flex gap-3.5 p-5 sm:p-6">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-foreground text-background dark:bg-brand dark:text-brand-ink">
              <step.icon className="size-4.5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground">Step {i + 1}</p>
              <h3 className="text-sm font-bold">{step.title}</h3>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{step.desc}</p>
            </div>
          </li>
        ))}
      </ol>

      <Feature name="formCreation">
        <div className="flex flex-wrap items-center gap-2 border-t border-border/60 bg-secondary/40 px-5 py-3.5 sm:px-8">
          <span className="mr-1 text-xs font-semibold text-muted-foreground">Quick start:</span>
          {QUICK_STARTS.map((title) => (
            <button
              key={title}
              type="button"
              onClick={() => onCreate(title)}
              className="cursor-pointer rounded-full border border-border/70 bg-card px-3 py-1 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
            >
              {title}
            </button>
          ))}
        </div>
      </Feature>
    </Card>
  );
}
