"use client";

import { useFeatures } from "~/hooks/api/features";

import { Feature } from "~/components/common/feature";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  IconSearch,
  IconForms,
  IconCompass,
  IconLayoutDashboard,
  IconInbox,
  IconPlus,
  IconCornerDownLeft,
  IconSettings,
  IconTemplate,
  IconChartBar,
  IconLifebuoy,
  type Icon,
} from "@tabler/icons-react";
import { toast } from "sonner";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
} from "~/components/ui/command";
import { CreateFormDialog, type CreateFormValues } from "~/components/forms/create-form-dialog";
import { useCreateForm, useListForms, useListPublicForms } from "~/hooks/api/form";
import { getSafeErrorMessage } from "~/lib/error";
import { openReportIssue } from "~/components/support/report-issue-dialog";

const MAX_FORMS_LIMIT = 14;

const ITEM_CLASS =
  "group flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 data-[selected=true]:bg-secondary data-[selected=true]:text-foreground";

/** Rounded square holding an icon, used on every result row. */
function IconTile({ icon: IconComp }: { icon: Icon }) {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground group-data-[selected=true]:bg-foreground group-data-[selected=true]:text-background dark:group-data-[selected=true]:bg-brand dark:group-data-[selected=true]:text-brand-ink">
      <IconComp className="size-4" />
    </span>
  );
}

/** "Enter" hint that appears on the highlighted row. */
function EnterHint({ label }: { label: string }) {
  return (
    <CommandShortcut className="ml-auto hidden shrink-0 items-center gap-1 text-xs tracking-normal text-muted-foreground group-data-[selected=true]:flex">
      {label}
      <IconCornerDownLeft className="size-3.5" />
    </CommandShortcut>
  );
}

function StatusChip({ live }: { live: boolean }) {
  return (
    <span
      className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
        live
          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
          : "bg-amber-500/15 text-amber-700 dark:text-amber-400"
      }`}
    >
      {live ? "Live" : "Draft"}
    </span>
  );
}

interface GlobalCommandPaletteProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Optional override for the "Create new form" action. */
  onCreateFormClick?: () => void;
}

export function GlobalCommandPalette({
  open: externalOpen,
  onOpenChange: setExternalOpen,
  onCreateFormClick,
}: GlobalCommandPaletteProps) {
  const isOn = useFeatures();
  const router = useRouter();
  const [internalOpen, setInternalOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  const isControlled = externalOpen !== undefined;
  const open = isControlled ? externalOpen : internalOpen;

  const handleOpenChange = (newVal: boolean) => {
    if (isControlled && setExternalOpen) {
      setExternalOpen(newVal);
    } else {
      setInternalOpen(newVal);
    }
    // Always start fresh the next time it opens
    if (!newVal) setQuery("");
  };

  // Global Ctrl+K / Cmd+K keyboard listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (isControlled && setExternalOpen) {
          setExternalOpen(!externalOpen);
        } else {
          setInternalOpen((prev) => !prev);
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isControlled, externalOpen, setExternalOpen]);

  const { forms: allForms } = useListForms();
  const { publicForms: templates } = useListPublicForms({});
  const { createFormAsync, error: createError } = useCreateForm();

  const userForms = useMemo(() => (allForms ?? []).filter((f) => !f.isArchived), [allForms]);
  const hasQuery = query.trim().length > 0;

  // With nothing typed we only show a short list; once typing, everything is searchable.
  const visibleForms = hasQuery ? userForms.slice(0, 50) : userForms.slice(0, 5);
  const visibleTemplates = hasQuery
    ? (templates ?? []).slice(0, 30)
    : (templates ?? []).slice(0, 4);

  const go = (path: string) => {
    handleOpenChange(false);
    router.push(path);
  };

  const handleCreateAction = () => {
    handleOpenChange(false);
    if (onCreateFormClick) {
      onCreateFormClick();
      return;
    }
    if (userForms.length >= MAX_FORMS_LIMIT) {
      toast.error(
        `Workspace form limit reached (${MAX_FORMS_LIMIT}/${MAX_FORMS_LIMIT}). Archive an older form to create a new one.`,
      );
      return;
    }
    setCreateOpen(true);
  };

  const handleCreateForm = async (values: CreateFormValues) => {
    try {
      const res = await createFormAsync({
        title: values.title.trim(),
        description: values.description ? values.description.trim() : undefined,
        visibility: values.visibility,
        isPublished: values.isPublished,
      });
      setCreateOpen(false);
      toast.success("Form created successfully!");
      if (res?.id) router.push(`/forms/${res.id}`);
    } catch (err: unknown) {
      toast.error(getSafeErrorMessage(err, "Failed to create form"));
    }
  };

  const pages: { label: string; path: string; icon: Icon; keywords: string }[] = [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: IconLayoutDashboard,
      keywords: "home overview",
    },
    { label: "Forms", path: "/forms", icon: IconForms, keywords: "all my forms list" },
    {
      label: "Submissions",
      path: "/submissions",
      icon: IconInbox,
      keywords: "responses answers results",
    },
    ...(isOn("publicTemplates")
      ? [{ label: "Templates", path: "/explore", icon: IconCompass, keywords: "explore gallery" }]
      : []),
    {
      label: "Settings",
      path: "/settings",
      icon: IconSettings,
      keywords: "account plan theme profile appearance",
    },
  ];

  return (
    <>
      <CommandDialog
        open={open}
        onOpenChange={handleOpenChange}
        title="Search"
        description="Search your forms and templates, or jump to a page."
        showCloseButton={false}
        className="max-w-[94vw] gap-0 overflow-hidden rounded-2xl border border-border/70 sm:max-w-xl"
      >
        <CommandInput
          value={query}
          onValueChange={setQuery}
          placeholder="Search forms, templates or pages..."
          className="h-12 text-base"
        />

        <CommandList className="max-h-[min(420px,60vh)] p-2">
          <CommandEmpty className="flex flex-col items-center gap-2 px-4 py-10 text-center">
            <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
              <IconSearch className="size-5" />
            </span>
            <span className="text-sm font-semibold text-foreground">Nothing found</span>
            <span className="text-xs text-muted-foreground">
              Try a different word, or create a new form.
            </span>
          </CommandEmpty>

          {/* Quick action */}
          <Feature name={["formCreation", "issueReports"]}>
            <CommandGroup heading="Quick action">
              <Feature name="formCreation">
                <CommandItem
                  value="action create new form"
                  onSelect={handleCreateAction}
                  className={ITEM_CLASS}
                >
                  <IconTile icon={IconPlus} />
                  <span className="text-sm font-semibold">Create a new form</span>
                  <EnterHint label="Create" />
                </CommandItem>
              </Feature>
              <Feature name="issueReports">
                <CommandItem
                  value="action report an issue problem bug help support feedback"
                  onSelect={() => {
                    handleOpenChange(false);
                    openReportIssue("BUG");
                  }}
                  className={ITEM_CLASS}
                >
                  <IconTile icon={IconLifebuoy} />
                  <span className="text-sm font-medium">Report an issue or get help</span>
                  <EnterHint label="Open" />
                </CommandItem>
              </Feature>
            </CommandGroup>
          </Feature>

          {/* Your forms */}
          {visibleForms.length > 0 && (
            <CommandGroup heading={hasQuery ? "Your forms" : "Recent forms"}>
              {visibleForms.map((form) => (
                <CommandItem
                  key={`form-${form.id}`}
                  value={`form ${form.title} ${form.description ?? ""} ${form.slug ?? ""}`}
                  onSelect={() => go(`/forms/${form.id}`)}
                  className={ITEM_CLASS}
                >
                  <IconTile icon={IconForms} />
                  <span className="flex min-w-0 flex-col">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-foreground">
                        {form.title}
                      </span>
                      <StatusChip live={form.isPublished} />
                    </span>
                    {form.description && (
                      <span className="truncate text-xs text-muted-foreground">
                        {form.description}
                      </span>
                    )}
                  </span>
                  <EnterHint label="Edit" />
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          {/* Responses shortcuts: only while searching, so the empty view stays short */}
          {hasQuery && userForms.length > 0 && (
            <CommandGroup heading="Responses">
              {userForms.slice(0, 50).map((form) => (
                <CommandItem
                  key={`resp-${form.id}`}
                  value={`responses answers submissions ${form.title}`}
                  onSelect={() => go(`/forms/${form.id}/submissions`)}
                  className={ITEM_CLASS}
                >
                  <IconTile icon={IconChartBar} />
                  <span className="truncate text-sm font-medium text-foreground">
                    Responses for {form.title}
                  </span>
                  <EnterHint label="Open" />
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          {/* Templates */}
          {visibleTemplates.length > 0 && (
            <Feature name="publicTemplates">
              <CommandGroup heading="Templates">
                {visibleTemplates.map((tpl) => (
                  <CommandItem
                    key={`template-${tpl.id}`}
                    value={`template ${tpl.title} ${tpl.category ?? ""} ${tpl.description ?? ""}`}
                    onSelect={() => go(`/explore?q=${encodeURIComponent(tpl.title)}`)}
                    className={ITEM_CLASS}
                  >
                    <IconTile icon={IconTemplate} />
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-medium text-foreground">
                        {tpl.title}
                      </span>
                      {tpl.description && (
                        <span className="truncate text-xs text-muted-foreground">
                          {tpl.description}
                        </span>
                      )}
                    </span>
                    <EnterHint label="View" />
                  </CommandItem>
                ))}
              </CommandGroup>
            </Feature>
          )}

          {/* Pages */}
          <CommandGroup heading="Go to">
            {pages.map((p) => (
              <CommandItem
                key={p.path}
                value={`go to page ${p.label} ${p.keywords}`}
                onSelect={() => go(p.path)}
                className={ITEM_CLASS}
              >
                <IconTile icon={p.icon} />
                <span className="text-sm font-medium">{p.label}</span>
                <EnterHint label="Open" />
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>

        {/* Footer: how to use it */}
        <div className="flex items-center justify-between gap-3 border-t border-border/60 bg-secondary/40 px-4 py-2.5 text-xs text-muted-foreground">
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="rounded bg-card px-1.5 py-0.5 font-semibold text-foreground">↑</kbd>
              <kbd className="rounded bg-card px-1.5 py-0.5 font-semibold text-foreground">↓</kbd>
              move
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded bg-card px-1.5 py-0.5 font-semibold text-foreground">↵</kbd>
              open
            </span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="rounded bg-card px-1.5 py-0.5 font-semibold text-foreground">Esc</kbd>
            close
          </span>
        </div>
      </CommandDialog>

      <CreateFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={handleCreateForm}
        errorMessage={createError?.message}
      />
    </>
  );
}

/**
 * The search button that sits in the top bar. Shows the right shortcut for the user's system.
 */
export function CommandSearchTrigger({
  onClick,
  className,
}: {
  onClick: () => void;
  className?: string;
}) {
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/i.test(navigator.userAgent));
  }, []);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Search forms, templates and pages"
      title={`Search (${isMac ? "⌘" : "Ctrl"} K)`}
      className={`group flex h-9 w-9 shrink-0 cursor-pointer select-none items-center justify-center gap-2 rounded-full border border-border/70 bg-card text-sm text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground sm:w-64 sm:justify-start sm:px-3.5 lg:w-72 ${
        className ?? ""
      }`}
    >
      <IconSearch className="size-4 shrink-0" />
      <span className="hidden flex-1 truncate text-left sm:inline">Search...</span>
      <kbd className="pointer-events-none hidden items-center gap-0.5 rounded-md bg-secondary px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground sm:inline-flex">
        {isMac ? "⌘" : "Ctrl"} K
      </kbd>
    </button>
  );
}
