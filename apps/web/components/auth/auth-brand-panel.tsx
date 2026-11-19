"use client";

import { useState } from "react";
import Link from "next/link";
import { IconArrowRight, IconCornerDownLeft } from "@tabler/icons-react";
import { ChaiFormLogo } from "~/components/brand/chaiform-logo";
import { Marker } from "~/components/marketing/primitives";
import { cn } from "~/lib/utils";

export interface AuthBrandPanelProps {
  headline?: React.ReactNode;
  subtitle?: string;
}

const OPTIONS = [
  {
    id: "leads",
    key: "A",
    title: "Lead capture & waitlist",
    desc: "Step-by-step qualification instead of a static form",
  },
  {
    id: "events",
    key: "B",
    title: "Event RSVP & tickets",
    desc: "Print-ready QR codes with hard capacity limits",
  },
  {
    id: "feedback",
    key: "C",
    title: "Customer feedback & CSAT",
    desc: "Star ratings people actually finish",
  },
] as const;

const CHIPS = ["14 question types", "8 themes", "Embed & CSV export"];

/** Left half of every auth page: cream -> gold panel with a small interactive form preview. */
export function AuthBrandPanel({
  headline = (
    <>
      Forms people <Marker>enjoy filling in.</Marker>
    </>
  ),
  subtitle = "Drag and drop your questions, share a link or QR code, and review every response in one place.",
}: AuthBrandPanelProps) {
  const [selected, setSelected] = useState<(typeof OPTIONS)[number]["id"]>("leads");

  return (
    <div className="gold-panel relative hidden h-full flex-col justify-between overflow-hidden rounded-[2rem] p-8 xl:p-12 lg:flex">
      <Link href="/" className="inline-flex w-fit items-center gap-2.5">
        <ChaiFormLogo size={32} priority />
        <span className="text-xl font-semibold tracking-tight text-foreground">ChaiForm</span>
      </Link>

      <div className="my-8">
        <h2 className="max-w-xl text-balance text-4xl font-semibold leading-[1.05] tracking-tight text-foreground xl:text-5xl">
          {headline}
        </h2>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-foreground/75">{subtitle}</p>

        <div className="mt-8 max-w-lg rounded-3xl bg-card p-5 shadow-[0_30px_60px_-30px_rgba(60,40,0,0.45)]">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Live preview
            </span>
            <span>Question 1 of 3</span>
          </div>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-secondary">
            <div className="h-full w-[38%] rounded-full bg-foreground" />
          </div>

          <h3 className="mt-5 flex items-center gap-1.5 text-lg font-semibold leading-snug">
            <span className="text-sm text-muted-foreground">1</span>
            <IconArrowRight className="size-3.5 text-muted-foreground" />
            What are you launching today?
          </h3>

          <div className="mt-4 space-y-2">
            {OPTIONS.map((opt) => {
              const on = selected === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelected(opt.id)}
                  aria-pressed={on}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-3 rounded-2xl p-3 text-left transition-colors",
                    on ? "bg-foreground text-background" : "bg-secondary hover:bg-secondary/70",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold",
                      on ? "bg-brand text-brand-ink" : "bg-card text-foreground",
                    )}
                  >
                    {opt.key}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{opt.title}</span>
                    <span
                      className={cn(
                        "block truncate text-xs",
                        on ? "text-background/65" : "text-muted-foreground",
                      )}
                    >
                      {opt.desc}
                    </span>
                  </span>
                  {on && <IconCornerDownLeft className="size-4 shrink-0 text-brand" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {CHIPS.map((c) => (
          <span
            key={c}
            className="rounded-full bg-card px-3 py-1.5 text-xs font-semibold text-foreground shadow-sm"
          >
            {c}
          </span>
        ))}
      </div>
    </div>
  );
}
