"use client";

import { useState } from "react";
import { IconDownload, IconGripVertical, IconStarFilled } from "@tabler/icons-react";
import { CONTAINER, SectionHeading } from "~/components/marketing/primitives";
import { cn } from "~/lib/utils";

const TABS = [
  { id: "build", label: "Build", text: "Reorder questions and mark the ones that are required." },
  { id: "style", label: "Style", text: "Pick an accent and see the form change straight away." },
  { id: "results", label: "Results", text: "Every answer in one table, ready to export." },
] as const;

type TabId = (typeof TABS)[number]["id"];

const QUESTIONS = [
  ["What is your name?", "Short text"],
  ["Where can we reach you?", "Email"],
  ["How did you hear about us?", "Single choice"],
  ["Rate your experience", "Star rating"],
] as const;

const ACCENTS = ["#f5c542", "#6366f1", "#ff5e62", "#10b981"];

const ROWS = [
  ["Asha", "asha@example.com", 5],
  ["Rohan", "rohan@example.com", 4],
  ["Meera", "meera@example.com", 5],
  ["Dev", "dev@example.com", 3],
] as const;

/** Sample product screens with illustrative data. */
export function ProductShowcaseSection() {
  const [tab, setTab] = useState<TabId>("build");
  const [accent, setAccent] = useState(ACCENTS[0]!);

  return (
    <section id="demo" className="ink-section scroll-mt-16 py-24 md:py-32">
      <div className={cn(CONTAINER, "grid items-center gap-12 lg:grid-cols-[1fr_1.4fr]")}>
        <div>
          <SectionHeading eyebrow="Inside ReplyForm" title="One calm workspace." />
          <div role="tablist" className="mt-10">
            {TABS.map((t) => {
              const active = t.id === tab;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "block w-full cursor-pointer border-l-4 py-4 pl-5 text-left transition-colors",
                    active ? "border-brand" : "border-white/12 text-white/45 hover:text-white",
                  )}
                >
                  <span className="block text-xl font-semibold">{t.label}</span>
                  <span className="mt-1 block text-sm opacity-70">{t.text}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-h-[420px] rounded-[2rem] bg-white p-5 text-foreground sm:p-8">
          <div key={tab} className="animate-rise">
            {tab === "build" && (
              <ul className="space-y-3">
                {QUESTIONS.map(([q, type], i) => (
                  <li
                    key={q}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl border-2 p-4",
                      i === 0 ? "border-foreground bg-brand/20" : "border-border",
                    )}
                  >
                    <IconGripVertical className="size-4 shrink-0 text-muted-foreground" />
                    <span className="min-w-0 flex-1 font-semibold">{q}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{type}</span>
                  </li>
                ))}
              </ul>
            )}

            {tab === "style" && (
              <div>
                <div className="flex gap-3">
                  {ACCENTS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-label={`Use accent ${c}`}
                      aria-pressed={c === accent}
                      onClick={() => setAccent(c)}
                      style={{ backgroundColor: c }}
                      className={cn(
                        "size-10 cursor-pointer rounded-full ring-offset-2 transition-transform hover:scale-110",
                        c === accent && "ring-2 ring-foreground",
                      )}
                    />
                  ))}
                </div>
                <div className="mt-6 rounded-2xl bg-foreground p-7 text-background">
                  <p className="text-2xl font-semibold">How was your visit?</p>
                  <div className="mt-5 flex gap-2" style={{ color: accent }}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <IconStarFilled key={n} className={cn("size-9", n === 5 && "opacity-25")} />
                    ))}
                  </div>
                  <span
                    className="mt-8 inline-block rounded-full px-6 py-2.5 text-sm font-bold text-black"
                    style={{ backgroundColor: accent }}
                  >
                    Submit
                  </span>
                </div>
              </div>
            )}

            {tab === "results" && (
              <div>
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold">4 responses</p>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-bold">
                    <IconDownload className="size-3.5" /> Export CSV
                  </span>
                </div>
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="text-muted-foreground">
                      <tr className="border-b border-border">
                        <th className="py-3 font-medium">Name</th>
                        <th className="py-3 font-medium">Email</th>
                        <th className="py-3 text-right font-medium">Rating</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ROWS.map(([name, email, rating]) => (
                        <tr key={email} className="border-b border-border">
                          <td className="py-4 font-semibold">{name}</td>
                          <td className="py-4 text-muted-foreground">{email}</td>
                          <td className="py-4 text-right font-semibold tabular-nums">
                            {rating} / 5
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
