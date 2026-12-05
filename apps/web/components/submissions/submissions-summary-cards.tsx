"use client";

import { IconInbox, IconHelpCircle, IconClock, IconTrendingUp } from "@tabler/icons-react";
import { Skeleton } from "~/components/ui/skeleton";

interface SubmissionsSummaryCardsProps {
  submissionsCount: number;
  fieldsCount: number;
  lastResponse: string;
  avgCompletionTime: string;
  submissionsLoading: boolean;
  fieldsLoading: boolean;
}

export function SubmissionsSummaryCards({
  submissionsCount,
  fieldsCount,
  lastResponse,
  avgCompletionTime,
  submissionsLoading,
  fieldsLoading,
}: SubmissionsSummaryCardsProps) {
  const metrics = [
    {
      label: "Responses",
      icon: IconInbox,
      value: submissionsCount,
      loading: submissionsLoading,
      hint: submissionsCount > 0 ? "Receiving responses" : "No responses yet",
      lead: true,
    },
    {
      label: "Questions",
      icon: IconHelpCircle,
      value: fieldsCount,
      loading: fieldsLoading,
      hint: "In this form",
    },
    {
      label: "Latest response",
      icon: IconClock,
      value: lastResponse,
      loading: submissionsLoading,
      hint: submissionsCount > 0 ? "Last submission time" : "No submissions yet",
    },
    {
      label: "Estimated pace",
      icon: IconTrendingUp,
      value: avgCompletionTime,
      loading: submissionsLoading,
      hint: "Average time to complete",
    },
  ];

  return (
    <dl className="ink-section grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 lg:grid-cols-4">
      {metrics.map((m) => (
        <div key={m.label} className="min-w-0 p-5 outline outline-white/10 sm:p-6">
          <dt className="flex items-center gap-2 text-sm text-white/60">
            <m.icon className="size-4" />
            {m.label}
          </dt>
          <dd
            className={`mt-2 truncate text-3xl font-semibold tracking-tight tabular-nums ${
              m.lead ? "text-[#f5c542]" : ""
            }`}
          >
            {m.loading ? <Skeleton className="h-9 w-16 bg-white/10" /> : m.value}
          </dd>
          <dd className="mt-1 truncate text-xs text-white/50">{m.hint}</dd>
        </div>
      ))}
    </dl>
  );
}
