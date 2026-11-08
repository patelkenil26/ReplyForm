"use client";

import type { MouseEvent } from "react";

const FEATURES = [
  {
    title: "Visual builder",
    text: "Add, reorder and edit questions on a canvas, with a live preview of what respondents will see.",
  },
  {
    title: "Themes",
    text: "Start from eight ready-made themes or set your own background, text and accent colors.",
  },
  {
    title: "Link, QR and embed",
    text: "Every form gets a clean public link, a print-ready QR code and an embed snippet for your site.",
  },
  {
    title: "Access controls",
    text: "Protect a form with a password, set a close date, cap the number of responses or choose a custom URL.",
  },
  {
    title: "Responses table",
    text: "Search and filter submissions, open any response in detail, and export to CSV or JSON.",
  },
  {
    title: "Templates",
    text: "Clone a public template into your workspace and edit it, so you never start from nothing.",
  },
];

function trackPointer(e: MouseEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
}

export function FeaturesGridSection() {
  return (
    <section id="features" className="scroll-mt-16 border-t border-border py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 className="max-w-2xl text-balance text-4xl font-semibold leading-[1.05] sm:text-5xl">
          The essentials, done properly.
        </h2>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
          Everything you need to collect answers, without a wall of settings to wade through.
        </p>
        <dl className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              onMouseMove={trackPointer}
              className="spotlight bg-card p-7 transition-colors"
            >
              <dt className="text-lg font-semibold">{f.title}</dt>
              <dd className="mt-2 leading-relaxed text-muted-foreground">{f.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
