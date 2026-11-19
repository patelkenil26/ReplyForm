"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  IconSearch,
  IconCompass,
  IconX,
  IconChartBar,
  IconMessageDots,
  IconCalendarEvent,
  IconBriefcase,
  IconBrain,
  IconForms,
} from "@tabler/icons-react";
import { Skeleton } from "~/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { useListForms, useListPublicForms, useUseTemplate } from "~/hooks/api/form";
import { useUser } from "~/hooks/api/auth";
import { getSafeErrorMessage } from "~/lib/error";
import { toast } from "sonner";
import { cn } from "~/lib/utils";
import { CardSheet, Marker, PageHero } from "~/components/marketing/primitives";
import { MarketingTemplateCard } from "~/components/marketing/template-card";
import { CtaSection } from "~/components/landing/cta-section";
import type { PublicTemplateItem } from "./template-card";
import { TemplatePreviewSheet } from "./template-preview-sheet";

const TEMPLATE_CATEGORIES = [
  { id: "ALL", label: "All templates", icon: IconCompass },
  { id: "SURVEYS", label: "Surveys & NPS", icon: IconChartBar },
  { id: "FEEDBACK", label: "Feedback", icon: IconMessageDots },
  { id: "EVENTS", label: "Events & RSVPs", icon: IconCalendarEvent },
  { id: "APPLICATIONS", label: "Job applications", icon: IconBriefcase },
  { id: "QUIZZES", label: "Quizzes", icon: IconBrain },
  { id: "GENERAL", label: "General forms", icon: IconForms },
];

export function TemplatesView() {
  const router = useRouter();
  const { user } = useUser();
  const { forms } = useListForms();
  const { applyTemplateAsync } = useUseTemplate();

  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"popular" | "questions" | "newest">("popular");
  const [cloningId, setCloningId] = useState<string | null>(null);

  // In-app preview sheet state
  const [previewTemplate, setPreviewTemplate] = useState<PublicTemplateItem | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const { publicForms, isLoading } = useListPublicForms();
  const allForms = useMemo(
    () => (publicForms as PublicTemplateItem[] | undefined) ?? [],
    [publicForms],
  );

  const folderCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: allForms.length };
    for (const form of allForms) {
      const cat = form.category?.toUpperCase() || "GENERAL";
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return counts;
  }, [allForms]);

  const filteredTemplates = useMemo(() => {
    return allForms.filter((tpl) => {
      if (
        selectedCategory !== "ALL" &&
        tpl.category?.toUpperCase() !== selectedCategory.toUpperCase()
      ) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      return (
        tpl.title.toLowerCase().includes(q) ||
        (tpl.description?.toLowerCase().includes(q) ?? false) ||
        (tpl.category?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [allForms, selectedCategory, searchQuery]);

  const sortedTemplates = useMemo(() => {
    return [...filteredTemplates].sort((a, b) => {
      if (sortBy === "popular") return (b.views ?? 0) - (a.views ?? 0);
      if (sortBy === "questions") return (b.fieldsCount ?? 0) - (a.fieldsCount ?? 0);
      return new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime();
    });
  }, [filteredTemplates, sortBy]);

  const handleOpenPreview = (tpl: PublicTemplateItem) => {
    setPreviewTemplate(tpl);
    setPreviewOpen(true);
  };

  const handleUseTemplate = async (templateId: string) => {
    if (!user) {
      toast.info("Please sign in or create an account to customize this template", {
        description: "Your selection will be preserved after signing in.",
      });
      router.push(`/login?redirect=/templates`);
      return;
    }

    const MAX_FORMS_LIMIT = 14;
    if ((forms?.length ?? 0) >= MAX_FORMS_LIMIT) {
      toast.error(
        `Workspace form limit reached (${MAX_FORMS_LIMIT}/${MAX_FORMS_LIMIT}). Please delete an older form to clone or use a new template.`,
      );
      return;
    }

    setCloningId(templateId);
    try {
      const res = await applyTemplateAsync({ formId: templateId });
      toast.success("Template cloned to your forms!");
      setPreviewOpen(false);
      router.push(`/forms/${res.id}`);
    } catch (err: unknown) {
      toast.error(getSafeErrorMessage(err, "Failed to clone template"));
    } finally {
      setCloningId(null);
    }
  };

  return (
    <div>
      <PageHero
        eyebrow="Templates"
        title={
          <>
            Start from a <Marker>ready-made</Marker> form.
          </>
        }
        lead="Test-drive any template live, or clone it to your workspace with one click."
      >
        {/* Search */}
        <div className="relative mx-auto w-full max-w-md">
          <IconSearch className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search templates by title or keyword"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search templates"
            className="h-12 w-full rounded-full bg-white pl-11 pr-11 text-sm text-foreground shadow-sm outline-none ring-1 ring-black/5 placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-foreground"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
              title="Clear search"
            >
              <IconX className="size-4" />
            </button>
          )}
        </div>

        {/* Categories */}
        <div className="mx-auto mt-6 flex max-w-4xl flex-wrap items-center justify-center gap-2">
          {TEMPLATE_CATEGORIES.map((cat) => {
            const selected = selectedCategory === cat.id;
            const count = folderCounts[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                aria-pressed={selected}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                  selected
                    ? "bg-foreground text-background"
                    : "bg-white/80 text-foreground hover:bg-white",
                )}
              >
                <cat.icon className="size-4" />
                <span>{cat.label}</span>
                {count !== undefined && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 text-xs tabular-nums",
                      selected ? "bg-white/20 text-background" : "bg-secondary text-foreground/70",
                    )}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </PageHero>

      {/* Grid */}
      <section className="mx-auto max-w-6xl px-4 pb-8 pt-12 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-sm text-foreground/70">
            {isLoading ? (
              "Loading templates…"
            ) : (
              <>
                Showing <strong className="text-foreground">{sortedTemplates.length}</strong> of{" "}
                <strong className="text-foreground">{allForms.length}</strong> templates
              </>
            )}
          </p>

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-foreground/70">Sort by</span>
            <Select
              value={sortBy}
              onValueChange={(val: "popular" | "questions" | "newest") => setSortBy(val)}
            >
              <SelectTrigger className="h-10 w-[160px] rounded-full border-0 bg-card text-sm font-medium shadow-none">
                <SelectValue placeholder="Sort templates" />
              </SelectTrigger>
              <SelectContent align="end" data-palette="golden" className="rounded-2xl">
                <SelectItem value="popular" className="cursor-pointer">
                  Most popular
                </SelectItem>
                <SelectItem value="questions" className="cursor-pointer">
                  Question count
                </SelectItem>
                <SelectItem value="newest" className="cursor-pointer">
                  Newest first
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <CardSheet>
          {isLoading ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-4 rounded-3xl bg-card p-3">
                  <Skeleton className="aspect-[16/9] w-full rounded-2xl" />
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-10 w-full" />
                  <div className="flex gap-2">
                    <Skeleton className="h-10 flex-1 rounded-full" />
                    <Skeleton className="h-10 flex-1 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : sortedTemplates.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {sortedTemplates.map((tpl) => (
                <MarketingTemplateCard
                  key={tpl.id}
                  template={tpl}
                  onPreview={handleOpenPreview}
                  onUseTemplate={handleUseTemplate}
                  isCloning={cloningId === tpl.id}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center rounded-3xl bg-card px-6 py-16 text-center">
              <span className="flex size-12 items-center justify-center rounded-xl bg-foreground text-brand">
                <IconCompass className="size-6" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">No matching templates</h3>
              <p className="mt-1 max-w-sm text-sm text-foreground/70">
                Try resetting your search or selecting a different category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("ALL");
                  setSearchQuery("");
                }}
                className="mt-5 inline-flex h-10 cursor-pointer items-center rounded-full bg-foreground px-5 text-sm font-semibold text-background hover:opacity-90"
              >
                Reset filters
              </button>
            </div>
          )}
        </CardSheet>
      </section>

      <CtaSection />

      <TemplatePreviewSheet
        template={previewTemplate}
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        onUseTemplate={handleUseTemplate}
        isCloning={cloningId === previewTemplate?.id}
        palette="golden"
      />
    </div>
  );
}
