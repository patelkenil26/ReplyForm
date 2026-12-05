"use client";

import { useFeatures } from "~/hooks/api/features";

import { useEffect, useState } from "react";
import { IconBug, IconHelpCircle, IconBulb, IconCheck, IconLoader2 } from "@tabler/icons-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import { trpc } from "~/trpc/client";
import { useUser } from "~/hooks/api/auth";
import { getSafeErrorMessage } from "~/lib/error";
import { landingTheme } from "~/config/landing-theme";

type Category = "BUG" | "HELP" | "FEEDBACK";

export const REPORT_ISSUE_EVENT = "replyform:report-issue";

/** Opens the "Report an issue" dialog from anywhere in the app. */
export function openReportIssue(category: Category = "BUG") {
  window.dispatchEvent(new CustomEvent(REPORT_ISSUE_EVENT, { detail: { category } }));
}

const CATEGORIES: { value: Category; label: string; icon: typeof IconBug; hint: string }[] = [
  { value: "BUG", label: "Something is broken", icon: IconBug, hint: "What went wrong?" },
  { value: "HELP", label: "I need help", icon: IconHelpCircle, hint: "What are you trying to do?" },
  { value: "FEEDBACK", label: "Idea or feedback", icon: IconBulb, hint: "Tell us your idea" },
];

const MAX_LENGTH = 2000;

/**
 * Lets anyone send a message straight to the ReplyForm team. The message arrives in a private
 * Discord channel together with the page they were on, so no screenshots or follow-up are needed.
 * Mount this once per page; open it with `openReportIssue()`.
 */
export function ReportIssueDialog() {
  const { user } = useUser();
  const report = trpc.support.reportIssue.useMutation();

  const isOn = useFeatures();
  const enabled = isOn("issueReports");
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<Category>("BUG");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      if (!enabled) {
        toast.info("Issue reports are turned off right now.");
        return;
      }
      const detail = (e as CustomEvent<{ category?: Category }>).detail;
      setCategory(detail?.category ?? "BUG");
      setSent(false);
      setOpen(true);
    };
    window.addEventListener(REPORT_ISSUE_EVENT, handler);
    return () => window.removeEventListener(REPORT_ISSUE_EVENT, handler);
  }, [enabled]);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      // Reset shortly after closing so the dialog does not flash while it animates out
      setTimeout(() => {
        setMessage("");
        setSent(false);
        report.reset();
      }, 200);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 5) {
      toast.error("Please write a few words about the problem.");
      return;
    }
    try {
      await report.mutateAsync({
        category,
        message: message.trim(),
        email: email.trim() || undefined,
        pageUrl: window.location.href,
        userAgent: navigator.userAgent.slice(0, 300),
      });
      setSent(true);
    } catch (err: unknown) {
      toast.error(getSafeErrorMessage(err, "Could not send your message. Please try again."));
    }
  };

  const active = CATEGORIES.find((c) => c.value === category) ?? CATEGORIES[0]!;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[94vw] rounded-2xl sm:max-w-md">
        {sent ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
              <IconCheck className="size-6" />
            </span>
            <DialogTitle className="text-lg">Thank you, we got it</DialogTitle>
            <DialogDescription>
              Your message reached the team.{" "}
              {email || user?.email ? "We will reply by email if needed." : ""}
            </DialogDescription>
            <Button
              onClick={() => handleOpenChange(false)}
              className={`mt-2 h-10 px-6 ${landingTheme.primaryButton}`}
            >
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Report an issue</DialogTitle>
              <DialogDescription>
                Tell us what happened. Your message goes straight to the ReplyForm team.
              </DialogDescription>
            </DialogHeader>

            <div
              className="grid grid-cols-3 gap-1.5 rounded-2xl bg-secondary p-1"
              role="radiogroup"
            >
              {CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  role="radio"
                  aria-checked={category === c.value}
                  onClick={() => setCategory(c.value)}
                  className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl px-1.5 py-2.5 text-center text-[11px] font-medium leading-tight transition-all sm:text-xs ${
                    category === c.value
                      ? "bg-card text-foreground shadow-xs font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <c.icon className="size-4" />
                  {c.label}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="report-message" className="text-sm font-medium text-foreground">
                {active.hint}
              </label>
              <Textarea
                id="report-message"
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, MAX_LENGTH))}
                placeholder="Write here in your own words..."
                rows={5}
                className="resize-none text-sm"
                autoFocus
              />
              <p className="text-right text-[11px] text-muted-foreground tabular-nums">
                {message.length} / {MAX_LENGTH}
              </p>
            </div>

            {!user && (
              <div className="space-y-1.5">
                <label htmlFor="report-email" className="text-sm font-medium text-foreground">
                  Your email <span className="font-normal text-muted-foreground">(optional)</span>
                </label>
                <Input
                  id="report-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="So we can reply to you"
                  className="text-sm"
                />
              </div>
            )}

            <p className="text-[11px] leading-relaxed text-muted-foreground">
              We also send the page you are on and your browser type, so we can find the problem
              faster. We never send passwords.
            </p>

            <DialogFooter className="gap-2 sm:gap-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() => handleOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={report.isPending || message.trim().length < 5}
                className={`gap-2 ${landingTheme.primaryButton}`}
              >
                {report.isPending && <IconLoader2 className="size-4 animate-spin" />}
                {report.isPending ? "Sending..." : "Send to team"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
