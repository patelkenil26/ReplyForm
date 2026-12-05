"use client";

import { Feature } from "~/components/common/feature";

import { useEffect } from "react";
import Link from "next/link";
import { IconAlertTriangle, IconRefresh, IconHome, IconLayoutDashboard } from "@tabler/icons-react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { getSafeErrorMessage } from "~/lib/error";
import { landingTheme } from "~/config/landing-theme";
import { trpc } from "~/trpc/client";
import { ReportIssueDialog, openReportIssue } from "~/components/support/report-issue-dialog";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const reportClientError = trpc.support.reportClientError.useMutation();

  useEffect(() => {
    // Log unexpected client error to monitoring
    console.error("Unhandled client error captured:", error);

    // Tell the team on Discord, once per distinct error per browser session
    const key = `replyform:reported:${error.digest ?? error.message}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // storage can be blocked; reporting is still fine
    }
    reportClientError.mutate({
      message: error.message?.slice(0, 500) || "Unknown client error",
      digest: error.digest,
      pageUrl: window.location.href,
      userAgent: navigator.userAgent.slice(0, 300),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center p-6 text-center overflow-hidden bg-background">
      <ReportIssueDialog />
      <div className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center"></div>

      <div className="flex max-w-md flex-col items-center gap-6">
        <div className="flex aspect-square size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive border border-destructive/20 shadow-md">
          <IconAlertTriangle className="size-6" />
        </div>

        <Badge
          variant="outline"
          className="border-destructive/30 bg-destructive/5 text-destructive text-xs px-3 py-1 font-mono uppercase tracking-wider"
        >
          Something Went Wrong
        </Badge>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl text-foreground">
            An unexpected error occurred
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {getSafeErrorMessage(
              error,
              "We encountered an issue while loading this page. You can try refreshing or returning to safety.",
            )}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto pt-2">
          <Button
            onClick={() => reset()}
            className={`w-full sm:w-auto gap-2 ${landingTheme.primaryButton}`}
          >
            <IconRefresh className="size-4" />
            <span>Try Again</span>
          </Button>

          <Feature name="issueReports">
            <Button asChild variant="outline" className="w-full sm:w-auto gap-2">
              <Link href="/dashboard">
                <IconLayoutDashboard className="size-4" />
                <span>Go to Dashboard</span>
              </Link>
            </Button>
          </Feature>
        </div>

        <p className="text-xs text-muted-foreground">
          The team has been notified automatically.{" "}
          <button
            type="button"
            onClick={() => openReportIssue("BUG")}
            className="cursor-pointer font-medium text-foreground underline-offset-2 hover:underline"
          >
            Add details
          </button>
        </p>

        <div className="flex items-center gap-4 text-xs text-muted-foreground pt-4 border-t border-border/40 w-full justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
          >
            <IconHome className="size-3.5" />
            <span>Return to ReplyForm Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
