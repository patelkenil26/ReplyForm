"use client";

import { IconClipboardText, IconSend, IconEye, IconTrendingUp } from "@tabler/icons-react";
import { Skeleton } from "~/components/ui/skeleton";

export interface DashboardMetricsProps {
  isDataLoading: boolean;
  totalForms: number;
  publishedCount: number;
  draftCount: number;
  totalSubmissions: number;
  totalViews: number;
  completionRate: number | null;
}

/** The four workspace numbers on one ink band, with responses leading in gold. */
export function DashboardMetrics({
  isDataLoading,
  totalForms,
  publishedCount,
  draftCount,
  totalSubmissions,
  totalViews,
  completionRate,
}: DashboardMetricsProps) {
  const metrics = [
    {
      label: "Responses",
      icon: IconSend,
      value: totalSubmissions,
      hint: totalSubmissions === 0 ? "No answers yet" : "Answers collected",
      lead: true,
    },
    {
      label: "Forms",
      icon: IconClipboardText,
      value: totalForms,
      hint: `${publishedCount} live · ${draftCount} draft`,
    },
    { label: "Views", icon: IconEye, value: totalViews, hint: "Times your forms were opened" },
    {
      label: "Completion rate",
      icon: IconTrendingUp,
      value: completionRate === null ? "—" : `${completionRate}%`,
      hint: completionRate === null ? "Shown after first response" : "Of visitors who finished",
    },
  ];

  return (
    <dl className="ink-section grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 lg:grid-cols-4">
      {metrics.map((m) => (
        <div key={m.label} className="p-5 outline outline-white/10 sm:p-7">
          <dt className="flex items-center gap-2 text-sm text-white/60">
            <m.icon className="size-4" />
            {m.label}
          </dt>
          <dd
            className={`mt-3 text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl ${
              m.lead ? "text-[#f5c542]" : ""
            }`}
          >
            {isDataLoading ? <Skeleton className="h-10 w-16 bg-white/10" /> : m.value}
          </dd>
          <dd className="mt-2 truncate text-xs text-white/50">{m.hint}</dd>
        </div>
      ))}
    </dl>
  );
}
