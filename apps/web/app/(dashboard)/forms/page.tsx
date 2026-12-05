"use client";

import { Feature } from "~/components/common/feature";

import { PageHeader } from "~/components/common/page-header";
import { Suspense, useMemo, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { IconPlus, IconArchive, IconLayoutList, IconSearch, IconX } from "@tabler/icons-react";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { QrCodeDialog } from "~/components/qr-code-dialog";
import { CreateFormDialog, type CreateFormValues } from "~/components/forms/create-form-dialog";
import { FormsTable, type FormListItem } from "~/components/forms/forms-table";
import {
  useCreateForm,
  useListForms,
  useUpdateFormVisibility,
  useCloneForm,
  useArchiveForm,
} from "~/hooks/api/form";
import { useUser } from "~/hooks/api/auth";
import { landingTheme } from "~/config/landing-theme";

export default function FormsPage() {
  return (
    <Suspense>
      <FormsPageContent />
    </Suspense>
  );
}

function FormsPageContent() {
  const router = useRouter();
  const { user, isLoading: isUserLoading } = useUser();
  const [activeTab, setActiveTab] = useState<"ACTIVE" | "ARCHIVED">("ACTIVE");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");
  const [createOpen, setCreateOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedQrForm, setSelectedQrForm] = useState<{
    title: string;
    url: string;
    slug?: string | null;
  } | null>(null);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace("/login?redirect=/forms");
    }
  }, [user, isUserLoading, router]);

  const { createFormAsync, error: createError } = useCreateForm();
  const { forms, isLoading } = useListForms();
  const { updateFormVisibilityAsync } = useUpdateFormVisibility();
  const { cloneFormAsync } = useCloneForm();
  const { archiveFormAsync } = useArchiveForm();

  const activeForms = useMemo(
    () => (forms as FormListItem[] | undefined)?.filter((f) => !f.isArchived) ?? [],
    [forms],
  );

  const archivedForms = useMemo(
    () => (forms as FormListItem[] | undefined)?.filter((f) => f.isArchived) ?? [],
    [forms],
  );

  const displayedForms = useMemo(() => {
    let list = activeTab === "ACTIVE" ? activeForms : archivedForms;
    if (statusFilter === "PUBLISHED") {
      list = list.filter((f) => f.isPublished);
    } else if (statusFilter === "DRAFT") {
      list = list.filter((f) => !f.isPublished);
    }
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase().trim();
    return list.filter(
      (f) =>
        f.title.toLowerCase().includes(q) ||
        (f.description?.toLowerCase().includes(q) ?? false) ||
        (f.slug?.toLowerCase().includes(q) ?? false),
    );
  }, [activeTab, activeForms, archivedForms, searchQuery, statusFilter]);

  const MAX_FORMS_LIMIT = 14;

  const handleOpenCreateModal = () => {
    if (activeForms.length >= MAX_FORMS_LIMIT) {
      toast.error(
        `Workspace form limit reached (${MAX_FORMS_LIMIT}/${MAX_FORMS_LIMIT}). Please archive an older form to create a new one.`,
      );
      return;
    }
    setCreateOpen(true);
  };

  const searchParams = useSearchParams();
  const wantsNew = searchParams.get("new") === "1";
  useEffect(() => {
    if (!wantsNew || isLoading) return;
    handleOpenCreateModal();
    router.replace("/forms");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsNew, isLoading]);

  const handleCreateForm = async (values: CreateFormValues) => {
    try {
      await createFormAsync({
        title: values.title,
        description: values.description || undefined,
        visibility: values.visibility,
        isPublished: values.isPublished,
      });
      setCreateOpen(false);
      toast.success("Form created successfully!");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to create form";
      toast.error(msg);
    }
  };

  const handleTogglePublish = async (formId: string, currentPublished: boolean) => {
    setUpdatingId(formId);
    try {
      await updateFormVisibilityAsync({
        formId,
        isPublished: !currentPublished,
      });
      toast.success(
        !currentPublished
          ? "Form published! Live & accepting responses."
          : "Form unpublished! Submissions paused.",
      );
    } catch {
      toast.error("Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleVisibilityChange = async (formId: string, visibility: "PUBLIC" | "UNLISTED") => {
    setUpdatingId(formId);
    try {
      await updateFormVisibilityAsync({
        formId,
        visibility,
      });
      toast.success(`Visibility changed to ${visibility === "PUBLIC" ? "Public" : "Unlisted"}`);
    } catch {
      toast.error("Failed to update visibility");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCloneForm = async (formId: string) => {
    try {
      await cloneFormAsync({ formId });
      toast.success("Form cloned successfully! Copy created with all questions.");
    } catch {
      toast.error("Failed to clone form");
    }
  };

  const handleToggleArchive = async (formId: string, isCurrentlyArchived: boolean) => {
    setUpdatingId(formId);
    try {
      await archiveFormAsync({
        formId,
        isArchived: !isCurrentlyArchived,
      });
      toast.success(
        isCurrentlyArchived
          ? "Form unarchived & restored to active list!"
          : "Form moved to archive.",
      );
    } catch {
      toast.error("Failed to update archive status");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCopyLink = (slugOrId: string) => {
    navigator.clipboard.writeText(`${window.location.origin}/form/${slugOrId}`);
    toast.success("Form link copied to clipboard!");
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 lg:p-8 w-full animate-in fade-in duration-300">
      <PageHeader
        title="Forms"
        description={
          <>
            Create, publish and share your forms.{" "}
            <span
              className={
                activeForms.length >= MAX_FORMS_LIMIT ? "font-semibold text-amber-600" : undefined
              }
            >
              {activeForms.length} of {MAX_FORMS_LIMIT} forms used.
            </span>
          </>
        }
        actions={
          <Feature name="formCreation">
            <Button
              onClick={handleOpenCreateModal}
              className={`h-11 cursor-pointer gap-1.5 px-6 text-sm ${landingTheme.primaryButton}`}
            >
              <IconPlus className="size-4" />
              <span>Create form</span>
            </Button>
          </Feature>
        }
      />

      {/* Toolbar: Active/Archived, status filter, search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-full bg-secondary p-0.5 text-xs">
            {(
              [
                { key: "ACTIVE", label: "Active", count: activeForms.length, icon: IconLayoutList },
                {
                  key: "ARCHIVED",
                  label: "Archived",
                  count: archivedForms.length,
                  icon: IconArchive,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 sm:py-1.5 font-semibold transition-all ${
                  activeTab === tab.key
                    ? "bg-foreground text-background dark:bg-brand dark:text-brand-ink shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <tab.icon className="size-3.5" />
                {tab.label}
                <span className="tabular-nums opacity-70">{tab.count}</span>
              </button>
            ))}
          </div>

          <div className="inline-flex items-center rounded-full bg-secondary p-0.5 text-xs">
            {(
              [
                { key: "ALL", label: "All" },
                { key: "PUBLISHED", label: "Published" },
                { key: "DRAFT", label: "Drafts" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setStatusFilter(opt.key)}
                className={`cursor-pointer rounded-full px-3 py-2 sm:py-1.5 font-medium transition-all ${
                  statusFilter === opt.key
                    ? "bg-card text-foreground shadow-xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full lg:w-72">
          <IconSearch className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <Input
            type="text"
            placeholder="Search by name or link..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`h-9 pl-9 pr-8 text-sm rounded-full bg-card border-border/70 ${landingTheme.inputFocus}`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label="Clear search"
            >
              <IconX className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Table Display */}
      <FormsTable
        forms={displayedForms}
        isLoading={isLoading}
        updatingId={updatingId}
        onTogglePublish={handleTogglePublish}
        onVisibilityChange={handleVisibilityChange}
        onCopyLink={handleCopyLink}
        onOpenQr={setSelectedQrForm}
        onClone={handleCloneForm}
        onToggleArchive={handleToggleArchive}
        emptyMessage={
          searchQuery.trim() || statusFilter !== "ALL"
            ? "No forms match your filters. Try clearing the search or status filter."
            : activeTab === "ACTIVE"
              ? "You have no forms yet."
              : "Nothing archived. Archived forms are hidden from your list but keep all their data."
        }
        onCreate={
          activeTab === "ACTIVE" && !searchQuery.trim() && statusFilter === "ALL"
            ? handleOpenCreateModal
            : undefined
        }
      />

      {/* Create Form Dialog */}
      <CreateFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={handleCreateForm}
        errorMessage={createError?.message}
      />

      {/* QR Code Sharing Dialog */}
      {selectedQrForm && (
        <QrCodeDialog
          open={!!selectedQrForm}
          onOpenChange={(isOpen) => {
            if (!isOpen) setSelectedQrForm(null);
          }}
          url={selectedQrForm.url}
          title={selectedQrForm.title}
          slug={selectedQrForm.slug}
        />
      )}
    </div>
  );
}
