"use client";

import Link from "next/link";
import { IconSparkles, IconArrowUpRight, IconCpu } from "@tabler/icons-react";
import { Card } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Progress } from "~/components/ui/progress";
import { Skeleton } from "~/components/ui/skeleton";
import { landingTheme } from "~/config/landing-theme";

export interface DashboardQuotaProps {
  isDataLoading: boolean;
  totalSubmissions: number;
  totalForms: number;
  publishedCount: number;
}

const MONTHLY_LIMIT = 250;
const FORMS_LIMIT = 14;

/**
 * Premium Workspace Capacity & Health Meter (Quota, Free Tier limits, and Health telemetry).
 */
export function DashboardQuota({
  isDataLoading,
  totalSubmissions,
  totalForms,
  publishedCount,
}: DashboardQuotaProps) {
  const usagePercent = Math.min(100, Math.round((totalSubmissions / MONTHLY_LIMIT) * 100));
  const remaining = Math.max(0, MONTHLY_LIMIT - totalSubmissions);
  const formsRemaining = Math.max(0, FORMS_LIMIT - totalForms);

  return (
    <Card
      className={`p-4 sm:p-5 rounded-2xl border ${landingTheme.cardBg} ${landingTheme.cardBorderHover} relative overflow-hidden transition-all`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div
            className={`flex size-8 items-center justify-center rounded-lg ${landingTheme.iconBg}`}
          >
            <IconCpu className="size-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-tight text-foreground">Your plan usage</h3>
            <p className="text-[11px] text-muted-foreground">Free beta plan</p>
          </div>
        </div>

        {formsRemaining === 0 && (
          <span
            className="inline-flex items-center text-[10px] px-2 py-0.5 rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400 font-semibold"
            title="Archive an older form to create a new one"
          >
            Form limit reached
          </span>
        )}
      </div>

      {/* Usage Progress */}
      <div className="space-y-2 mb-4">
        <div className="flex items-baseline justify-between text-xs">
          <span className="text-muted-foreground font-medium flex items-center gap-1">
            <span>Responses this month</span>
          </span>
          <span className="font-bold text-foreground tabular-nums">
            {isDataLoading ? (
              <Skeleton className="inline-block h-3 w-12" />
            ) : (
              <>
                <span className={landingTheme.primaryText}>{totalSubmissions}</span>
                <span className="text-muted-foreground/80"> / {MONTHLY_LIMIT}</span>
              </>
            )}
          </span>
        </div>

        <div className="relative">
          <Progress value={usagePercent} className="h-2 bg-muted/60" />
        </div>

        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span>{remaining} responses left</span>
          <span className="font-semibold text-foreground">{usagePercent}% used</span>
        </div>
      </div>

      {/* Workspace Quick Stats Grid */}
      <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-secondary/50 text-xs mb-4">
        <div>
          <span className="text-[11px] font-medium text-muted-foreground block">Forms</span>
          <span className="font-bold text-foreground mt-0.5 inline-block text-sm tabular-nums">
            {isDataLoading ? (
              <Skeleton className="h-4 w-6" />
            ) : (
              <span className={totalForms >= FORMS_LIMIT ? "text-amber-500" : "text-foreground"}>
                {totalForms} / {FORMS_LIMIT}
              </span>
            )}
          </span>
        </div>
        <div>
          <span className="text-[11px] font-medium text-muted-foreground block">Live</span>
          <span className="font-bold text-foreground mt-0.5 inline-block text-sm tabular-nums">
            {isDataLoading ? (
              <Skeleton className="h-4 w-6" />
            ) : (
              `${publishedCount} of ${totalForms}`
            )}
          </span>
        </div>
      </div>

      {/* Upgrade Callout */}
      <Button
        asChild
        variant="outline"
        size="sm"
        className={`w-full h-8 text-xs justify-between border-border/70 ${landingTheme.buttonOutlineHover} group`}
        title="View plans and capabilities"
      >
        <Link href="/pricing">
          <span className="flex items-center gap-1.5 font-semibold">
            <IconSparkles className={`size-3.5 ${landingTheme.iconColor}`} />
            <span>See plans</span>
          </span>
          <IconArrowUpRight className="size-3.5 text-muted-foreground group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </Button>
    </Card>
  );
}
