"use client";

import { useFeatures } from "~/hooks/api/features";

import { Feature } from "~/components/common/feature";

import { use, useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { ClockIcon, UsersIcon, LockIcon, Loader2Icon, CornerDownLeft } from "lucide-react";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import { Skeleton } from "~/components/ui/skeleton";
import { FieldGroup } from "~/components/ui/field";
import { useGetForm, useRecordFormView } from "~/hooks/api/form";
import { useSubmitForm } from "~/hooks/api/form-submission";
import { trpc } from "~/trpc/client";
import { FormFieldRenderer } from "~/components/public-form/form-field-renderer";
import { FormClosedScreen } from "~/components/public-form/form-closed-screen";
import { FormSuccessScreen } from "~/components/public-form/form-success-screen";
import { FormWelcomeScreen } from "~/components/public-form/form-welcome-screen";
import { ReportIssueDialog, openReportIssue } from "~/components/support/report-issue-dialog";
import { FormUnlockCard } from "~/components/forms/form-unlock-card";
import { getSafeErrorMessage } from "~/lib/error";
import { landingTheme } from "~/config/landing-theme";
import { resolveFormTheme } from "~/config/form-themes";
import type { PublicFormField } from "~/components/public-form/types";

export default function PublicFormPage({
  params,
  searchParams,
}: {
  params: Promise<{ form_id: string }>;
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const isOn = useFeatures();
  const { form_id: formId } = use(params);
  const resolvedSearch = searchParams ? use(searchParams) : undefined;
  const isEmbed = resolvedSearch?.embed === "true" || resolvedSearch?.embed === "1";
  const themeMode = (
    typeof resolvedSearch?.theme === "string" ? resolvedSearch.theme : "default"
  ).toLowerCase();
  const hideTitle = resolvedSearch?.hide_title === "true" || resolvedSearch?.hide_title === "1";

  const [enteredPassword, setEnteredPassword] = useState<string | undefined>(undefined);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const { form, isLoading } = useGetForm(formId, enteredPassword);
  const { recordView } = useRecordFormView();
  const [viewRecorded, setViewRecorded] = useState(false);
  const { submitFormAsync } = useSubmitForm();
  const [submitted, setSubmitted] = useState(false);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const [sourceMetadata, setSourceMetadata] = useState<Record<string, string>>({});
  const utils = trpc.useUtils();

  // Capture where the visitor came from (utm_*, ref, any extra URL params, referrer).
  // These are saved with the response so creators can see which campaign a lead came from.
  useEffect(() => {
    const found: Record<string, string> = {};
    const SKIP = new Set(["embed", "theme", "hide_title", "password", "token"]);
    new URLSearchParams(window.location.search).forEach((value, key) => {
      const k = key.toLowerCase().trim().slice(0, 60);
      if (k && value && !SKIP.has(k) && Object.keys(found).length < 15) {
        found[k] = value.slice(0, 300);
      }
    });
    if (document.referrer) {
      try {
        const ref = new URL(document.referrer);
        if (ref.origin !== window.location.origin) found.referrer = ref.origin + ref.pathname;
      } catch {
        // ignore a malformed referrer
      }
    }
    setSourceMetadata(found);
  }, []);

  // Cross-window postMessage auto-resizing and background styling for iframe embeds
  useEffect(() => {
    if (!isEmbed) return;

    const hadDarkClass = document.documentElement.classList.contains("dark");

    if (themeMode === "transparent") {
      document.documentElement.style.backgroundColor = "transparent";
      document.body.style.backgroundColor = "transparent";
    } else if (themeMode === "light") {
      document.documentElement.classList.remove("dark");
      document.documentElement.style.backgroundColor = "#ffffff";
      document.body.style.backgroundColor = "#ffffff";
    } else if (themeMode === "dark") {
      document.documentElement.classList.add("dark");
    }

    const sendHeight = () => {
      const scrollH = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
      // The second name is for sites still running a cached copy of the old embed.js
      for (const type of ["replyform:resize", "chaiform:resize"]) {
        window.parent.postMessage({ type, height: scrollH }, "*");
      }
    };

    sendHeight();
    const ro = new ResizeObserver(() => sendHeight());
    ro.observe(document.body);

    return () => {
      ro.disconnect();
      document.documentElement.style.backgroundColor = "";
      document.body.style.backgroundColor = "";
      // Restore whatever theme class the page had before (do not force dark)
      document.documentElement.classList.toggle("dark", hadDarkClass);
    };
  }, [isEmbed, themeMode, form, submitted]);

  useEffect(() => {
    if (form?.id && !viewRecorded) {
      recordView({ formId: form.id });
      setViewRecorded(true);
    }
  }, [form?.id, viewRecorded, recordView]);

  const handleUnlock = async (pwd: string) => {
    setIsUnlocking(true);
    try {
      const res = await utils.form.getForm.fetch({ formId, password: pwd });
      if (res && res.isUnlocked) {
        setEnteredPassword(pwd);
        toast.success("Form unlocked!");
      } else {
        throw new Error("Invalid password");
      }
    } catch (err: unknown) {
      const msg = getSafeErrorMessage(err, "Invalid form password");
      toast.error(msg);
      throw new Error(msg);
    } finally {
      setIsUnlocking(false);
    }
  };

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = useCallback(
    async (data: Record<string, unknown>) => {
      if (!form) return;
      try {
        const values = (form.fields ?? [])
          .filter((field) => data[field.id] !== undefined && data[field.id] !== "")
          .map((field) => {
            const rawVal = data[field.id];
            const stringVal = Array.isArray(rawVal) ? rawVal.join(", ") : String(rawVal);
            return {
              formFieldId: field.id,
              value: stringVal,
            };
          });

        await submitFormAsync({
          formId: form.id,
          values,
          password: enteredPassword,
          website: honeypotRef.current?.value ?? "",
          metadata: Object.keys(sourceMetadata).length > 0 ? sourceMetadata : undefined,
        });
        setSubmitted(true);
      } catch (err: unknown) {
        toast.error(getSafeErrorMessage(err, "Failed to submit form"));
      }
    },
    [form, enteredPassword, submitFormAsync, sourceMetadata],
  );

  // Hotkey support: Ctrl+Enter or Cmd+Enter to submit form from anywhere
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        if (isSubmitting) return; // avoid duplicate submissions from key repeat
        handleSubmit(onSubmit as Parameters<typeof handleSubmit>[0])();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSubmit, onSubmit, isSubmitting]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-start justify-center py-16 px-4 animate-in fade-in duration-300">
        <div className="w-full max-w-lg space-y-8">
          {/* Header Skeleton */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-24 rounded-full" />
              <Skeleton className="h-5 w-32 rounded-full" />
            </div>
            <Skeleton className="h-8 w-3/4 rounded-lg" />
            <Skeleton className="h-4 w-full rounded" />
            <Skeleton className="h-4 w-2/3 rounded" />
          </div>

          {/* Field Skeletons */}
          <div className="space-y-5 pt-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2.5 p-4 rounded-xl border bg-card/60">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-12" />
                </div>
                <Skeleton className="h-10 w-full rounded-md" />
              </div>
            ))}
          </div>

          {/* Submit Button Skeleton */}
          <Skeleton className="h-11 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center bg-background">
        <div className="flex max-w-sm flex-col items-center gap-4">
          <div className="flex aspect-square size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground border">
            <LockIcon className="size-5" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold tracking-tight">Form Not Available</h1>
            <p className="text-sm text-muted-foreground">
              This form doesn&apos;t exist, may be private, or has been deleted by its author.
            </p>
          </div>
          <div className="flex items-center gap-2 pt-2">
            <Button asChild size="sm" variant="outline" className={landingTheme.buttonOutlineHover}>
              <Link href="/">Back to Home</Link>
            </Button>
            <Feature name="publicTemplates">
              <Button asChild size="sm" className={landingTheme.primaryButton}>
                <Link href="/explore">Templates</Link>
              </Button>
            </Feature>
          </div>
        </div>
      </div>
    );
  }

  const isFormClosed =
    !isOn("formResponses") ||
    !form.isOpen ||
    !form.isPublished ||
    form.isExpired ||
    form.isLimitReached ||
    form.isArchived;

  if (isFormClosed) {
    return (
      <FormClosedScreen
        isArchived={form.isArchived}
        isExpired={form.isExpired}
        closesAt={form.closesAt}
        isLimitReached={form.isLimitReached}
        responseLimit={form.responseLimit}
        isPublished={form.isPublished}
      />
    );
  }

  if (form.isPasswordProtected && !form.isUnlocked) {
    return (
      <FormUnlockCard
        title={form.title}
        description={form.description}
        onUnlock={handleUnlock}
        isUnlocking={isUnlocking}
      />
    );
  }

  const activeTheme = resolveFormTheme(
    form?.themePreset,
    form?.customBgColor,
    form?.customTextColor,
    form?.customAccentColor,
  );

  if (submitted) {
    return (
      <FormSuccessScreen
        formTitle={form.title}
        customTitle={form.thankYouTitle}
        customDescription={form.thankYouDescription}
        buttonText={form.thankYouButtonText}
        buttonUrl={form.thankYouButtonUrl}
        autoRedirectUrl={form.autoRedirectUrl}
        hideBranding={form.hideBranding}
        theme={activeTheme}
        onReset={() => {
          reset();
          setSubmitted(false);
          setIsStarted(false);
        }}
      />
    );
  }

  if (form.showWelcomeScreen && !isStarted) {
    return (
      <FormWelcomeScreen
        title={form.title}
        description={form.description}
        welcomeTitle={form.welcomeTitle}
        welcomeDescription={form.welcomeDescription}
        welcomeButtonText={form.welcomeButtonText}
        estimatedTime={form.estimatedTime}
        fieldCount={form.fields?.length ?? 0}
        category={form.category}
        theme={activeTheme}
        onStart={() => setIsStarted(true)}
        isEmbed={isEmbed}
      />
    );
  }

  const sortedFields = [...(form.fields ?? [])].sort(
    (a, b) => parseFloat(a.index) - parseFloat(b.index),
  );

  const containerClasses = isEmbed
    ? `w-full flex items-start justify-center py-3 px-2 sm:px-4 transition-colors ${
        themeMode === "light"
          ? "bg-white text-neutral-900"
          : themeMode === "dark"
            ? "bg-neutral-950 text-neutral-100"
            : "bg-transparent text-foreground"
      }`
    : "min-h-screen flex items-start justify-center py-16 px-4 transition-colors";

  return (
    <div
      className={containerClasses}
      style={
        !isEmbed ? { background: activeTheme.background, color: activeTheme.textColor } : undefined
      }
    >
      <div className="w-full max-w-lg">
        {(!hideTitle || form.closesAt || form.responseLimit || form.isPasswordProtected) && (
          <div className="mb-6">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              {form.closesAt && (
                <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground border">
                  <ClockIcon className="size-3 text-amber-500" />
                  Closes{" "}
                  {new Date(form.closesAt).toLocaleString([], {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
              )}
              {form.responseLimit && (
                <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground border">
                  <UsersIcon className="size-3 text-blue-500" />
                  {form.submissionCount} / {form.responseLimit} responses
                </span>
              )}
              {form.isPasswordProtected && (
                <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <LockIcon className="size-3" />
                  Unlocked Access
                </span>
              )}
            </div>
            {!hideTitle && (
              <>
                <h1 className="text-2xl font-bold tracking-tight">{form.title}</h1>
                {form.description && <p className="mt-2 text-sm opacity-80">{form.description}</p>}
              </>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit as Parameters<typeof handleSubmit>[0])}>
          {/* Honeypot: invisible to people, tempting to bots. Anything typed here is discarded. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>
              Website
              <input
                ref={honeypotRef}
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
              />
            </label>
          </div>
          <FieldGroup>
            {sortedFields.length === 0 ? (
              <p className="text-sm opacity-70">This form has no fields yet.</p>
            ) : (
              sortedFields.map((field) => (
                <FormFieldRenderer
                  key={field.id}
                  field={field as PublicFormField}
                  register={register}
                  setValue={setValue}
                  watch={watch}
                  errors={errors}
                />
              ))
            )}
          </FieldGroup>

          {sortedFields.length > 0 && (
            <div className="mt-8 flex flex-col items-center gap-2">
              <Button
                type="submit"
                className={`w-full h-11 text-sm font-semibold transition-all shadow-md gap-2 ${
                  !activeTheme ? landingTheme.primaryButton : ""
                }`}
                style={{
                  background: activeTheme.accentColor,
                  color: activeTheme.accentTextColor,
                  boxShadow: `0 10px 25px -5px ${activeTheme.glowColor}`,
                }}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2Icon className="size-4 animate-spin text-neutral-950" />
                    <span>Submitting response...</span>
                  </>
                ) : (
                  <span>{form.submitButtonText || "Submit Response"}</span>
                )}
              </Button>
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground select-none">
                <span>Tip: Press</span>
                <kbd className="px-1.5 py-0.5 text-[10px] font-mono font-medium rounded border bg-muted shadow-2xs">
                  Ctrl
                </kbd>
                <span>+</span>
                <kbd className="px-1.5 py-0.5 text-[10px] font-mono font-medium rounded border bg-muted shadow-2xs inline-flex items-center gap-0.5">
                  Enter <CornerDownLeft className="size-2.5" />
                </kbd>
                <span>to submit from anywhere</span>
              </div>
            </div>
          )}
        </form>

        {!form.hideBranding && (
          <div className="mt-8 flex items-center justify-center gap-1.5 text-[11px] opacity-70">
            <span>Powered by</span>
            <Link
              href="/"
              target="_blank"
              className="font-medium underline-offset-2 hover:underline"
            >
              ReplyForm
            </Link>
            <Feature name="issueReports">
              <span aria-hidden="true">&middot;</span>
              <button
                type="button"
                onClick={() => openReportIssue("BUG")}
                className="cursor-pointer underline-offset-2 hover:underline"
              >
                Report a problem
              </button>
            </Feature>
            <ReportIssueDialog />
          </div>
        )}
      </div>
    </div>
  );
}
