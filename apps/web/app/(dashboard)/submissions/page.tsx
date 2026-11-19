"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  IconInbox,
  IconExternalLink,
  IconCheck,
  IconCopy,
  IconPencil,
  IconPlus,
  IconChartBar,
  IconTable,
} from "@tabler/icons-react";
import { toast } from "sonner";

import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";
import { Skeleton } from "~/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import {
  SubmissionsTable,
  type SubmissionField,
  type SubmissionItem,
} from "~/components/submissions/submissions-table";
import { SubmissionsSummaryCards } from "~/components/submissions/submissions-summary-cards";
import { FormAnalyticsView } from "~/components/analytics/form-analytics-view";
import { useListForms } from "~/hooks/api/form";
import { useGetFields } from "~/hooks/api/form-field";
import { useGetFormSubmissions } from "~/hooks/api/form-submission";
import { useUser } from "~/hooks/api/auth";
import { landingTheme } from "~/config/landing-theme";
import { formatRelativeTime } from "~/lib/date-utils";

function SubmissionsHubContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialFormId = searchParams.get("formId");

  const { user, isLoading: isUserLoading } = useUser();

  useEffect(() => {
    if (!isUserLoading && !user) {
      const redirectUrl = initialFormId ? `/submissions?formId=${initialFormId}` : "/submissions";
      router.replace(`/login?redirect=${encodeURIComponent(redirectUrl)}`);
    }
  }, [user, isUserLoading, router, initialFormId]);

  const { forms, isLoading: formsLoading } = useListForms();
  const [selectedFormId, setSelectedFormId] = useState<string>("");
  const [copied, setCopied] = useState(false);

  // Auto-select first form or sync from searchParams
  useEffect(() => {
    if (!forms || forms.length === 0) return;

    if (initialFormId && forms.some((f) => f.id === initialFormId)) {
      setSelectedFormId(initialFormId);
    } else if (!selectedFormId || !forms.some((f) => f.id === selectedFormId)) {
      setSelectedFormId(forms[0]?.id ?? "");
    }
  }, [forms, initialFormId, selectedFormId]);

  const handleFormChange = (newFormId: string) => {
    setSelectedFormId(newFormId);
    router.replace(`/submissions?formId=${newFormId}`, { scroll: false });
  };

  const currentForm = useMemo(
    () => forms?.find((f) => f.id === selectedFormId),
    [forms, selectedFormId],
  );

  const { fields, isLoading: fieldsLoading } = useGetFields(selectedFormId || "");
  const { submissions, isLoading: submissionsLoading } = useGetFormSubmissions(
    selectedFormId || "",
  );

  const isDataLoading = fieldsLoading || submissionsLoading;

  const handleCopyLink = () => {
    if (!currentForm) return;
    const target = currentForm.slug || currentForm.id;
    const url = `${window.location.origin}/form/${target}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success("Public form link copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const submissionsCount = submissions?.length ?? 0;
  const fieldsCount = fields?.length ?? 0;

  const lastResponse = useMemo(() => {
    if (!submissions || submissions.length === 0) return "—";
    const sorted = [...submissions].sort((a, b) => {
      const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return db - da;
    });
    return formatRelativeTime(sorted[0]?.createdAt);
  }, [submissions]);

  const avgCompletionTime = useMemo(() => {
    if (!submissions || submissions.length === 0) return "—";
    const sec = Math.max(25, fieldsCount * 15);
    return sec < 60 ? `~${sec}s` : `~${Math.round(sec / 60)}m`;
  }, [submissions, fieldsCount]);

  if (formsLoading) {
    return (
      <div className="flex flex-col gap-6 p-4 md:p-6 lg:p-8 w-full">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  if (!forms || forms.length === 0) {
    return (
      <div className="flex flex-col gap-6 p-4 md:p-6 lg:p-8 w-full animate-in fade-in duration-300">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Submissions</h1>
          <p className="text-sm text-muted-foreground mt-1">
            See, search and export the answers people send in.
          </p>
        </div>

        <Card
          className={`flex flex-col items-center justify-center p-12 text-center border-dashed rounded-2xl ${landingTheme.cardBorderHover}`}
        >
          <div className="flex size-14 items-center justify-center rounded-2xl mb-4 bg-foreground text-background dark:bg-brand dark:text-brand-ink">
            <IconInbox className="size-7" />
          </div>
          <h3 className="text-lg font-semibold">No forms yet</h3>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            Create a form and share it. Every response will show up here, ready to search and
            export.
          </p>
          <Button asChild className={`mt-6 gap-2 text-xs h-9 ${landingTheme.primaryButton}`}>
            <Link href="/forms">
              <IconPlus className="size-4" />
              <span>Create your first form</span>
            </Link>
          </Button>
        </Card>
      </div>
    );
  }

  const formTarget = currentForm?.slug || currentForm?.id;
  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 lg:p-8 w-full animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Submissions</h1>
        <p className="text-sm text-muted-foreground">
          Pick a form to see the answers people have sent in.
        </p>
      </div>

      {/* Form picker + quick actions */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-3.5 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
          <span className="text-xs font-semibold text-muted-foreground">Showing responses for</span>
          <Select value={selectedFormId} onValueChange={handleFormChange}>
            <SelectTrigger
              className={`h-9 w-full text-sm font-medium rounded-full bg-background sm:w-[300px] ${landingTheme.inputFocus}`}
            >
              <SelectValue placeholder="Select a form..." />
            </SelectTrigger>
            <SelectContent>
              {forms.map((f) => (
                <SelectItem key={f.id} value={f.id} className="text-sm">
                  <span className="flex items-center gap-2">
                    <span className="truncate max-w-[220px] font-medium">{f.title}</span>
                    <span className="text-[11px] text-muted-foreground">
                      {f.isPublished ? "Live" : "Draft"}
                    </span>
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {currentForm && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              className="h-9 gap-1.5 rounded-full px-4 text-sm"
              onClick={handleCopyLink}
              title="Copy the public link of this form"
            >
              {copied ? (
                <>
                  <IconCheck className="size-4 text-emerald-700 dark:text-emerald-400" />
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                    Copied
                  </span>
                </>
              ) : (
                <>
                  <IconCopy className="size-4" />
                  <span>Copy link</span>
                </>
              )}
            </Button>

            <Button
              variant="outline"
              className="h-9 gap-1.5 rounded-full px-4 text-sm"
              asChild
              title="Edit the questions of this form"
            >
              <Link href={`/forms/${currentForm.id}`}>
                <IconPencil className="size-4" />
                <span>Edit form</span>
              </Link>
            </Button>

            <Button
              className={`h-9 gap-1.5 px-4 text-sm ${landingTheme.primaryButton}`}
              asChild
              title="Open the live form in a new tab"
            >
              <Link href={`/form/${formTarget}`} target="_blank">
                <IconExternalLink className="size-4" />
                <span>Open live form</span>
              </Link>
            </Button>
          </div>
        )}
      </div>

      {/* Summary Stats Row */}
      {currentForm && (
        <SubmissionsSummaryCards
          submissionsCount={submissionsCount}
          fieldsCount={fieldsCount}
          lastResponse={lastResponse}
          avgCompletionTime={avgCompletionTime}
          submissionsLoading={submissionsLoading}
          fieldsLoading={fieldsLoading}
        />
      )}

      {/* Main Content Tabs: Responses Table vs Analytics */}
      <Tabs defaultValue="responses" className="w-full">
        <TabsList className="mb-2 inline-flex h-auto items-center p-0.5 rounded-full bg-secondary gap-1">
          <TabsTrigger
            value="responses"
            className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border border-transparent data-[state=active]:!bg-card data-[state=active]:!text-foreground data-[state=active]:!shadow-xs text-muted-foreground hover:text-foreground"
          >
            <IconTable
              className={`size-3.5 text-muted-foreground ${landingTheme.tabActiveIcon} transition-colors`}
            />
            <span>Responses</span>
            <span className="ml-1 px-1.5 py-0.2 text-[10px] rounded-full font-medium tabular-nums bg-muted/40 text-muted-foreground border border-border/40 group-data-[state=active]:bg-muted group-data-[state=active]:text-foreground group-data-[state=active]:border-border/70 transition-colors">
              {submissionsCount}
            </span>
          </TabsTrigger>
          <TabsTrigger
            value="analytics"
            className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border border-transparent data-[state=active]:!bg-card data-[state=active]:!text-foreground data-[state=active]:!shadow-xs text-muted-foreground hover:text-foreground"
          >
            <IconChartBar
              className={`size-3.5 text-muted-foreground ${landingTheme.tabActiveIcon} transition-colors`}
            />
            <span>Charts</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="analytics" className="pt-2">
          <FormAnalyticsView
            formTitle={currentForm?.title}
            viewsCount={currentForm?.views ?? 0}
            submissions={submissions as SubmissionItem[] | undefined}
            fields={fields as SubmissionField[] | undefined}
            isLoading={isDataLoading}
          />
        </TabsContent>

        <TabsContent value="responses" className="pt-2">
          <SubmissionsTable
            fields={fields as SubmissionField[] | undefined}
            submissions={submissions as SubmissionItem[] | undefined}
            isLoading={isDataLoading}
            formTitle={currentForm?.title}
            onCopyShareLink={handleCopyLink}
            formSlugOrId={currentForm?.slug || currentForm?.id}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function SubmissionsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6">
          <Skeleton className="h-10 w-48 mb-4" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <SubmissionsHubContent />
    </Suspense>
  );
}
