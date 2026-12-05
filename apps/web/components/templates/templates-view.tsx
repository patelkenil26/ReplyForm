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
import { CONTAINER, Marker, PageHero } from "~/components/marketing/primitives";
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
    if ((forms?.filter((f) => !f.isArchived).length ?? 0) >= MAX_FORMS_LIMIT) {
      toast.error(
        `Workspace form limit reached (${MAX_FORMS_LIMIT}/${MAX_FORMS_LIMIT}). Please archive an older form to clone or use a new template.`,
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
            Don’t start <Marker>from blank.</Marker>
          </>
        }
        lead="Preview any template, then copy it into your workspace and make it yours."
      >
        <div className="relative w-full md:w-80">
          <IconSearch className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search templates"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search templates"
            className="h-12 w-full rounded-full border border-foreground/20 bg-white pl-11 pr-11 text-sm outline-none focus-visible:border-foreground focus-visible:ring-4 focus-visible:ring-brand/50"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full hover:bg-secondary"
            >
              <IconX className="size-4" />
            </button>
          )}
        </div>
      </PageHero>

      <section className={cn(CONTAINER, "py-12 md:py-16")}>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {TEMPLATE_CATEGORIES.map((cat) => {
            const selected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                aria-pressed={selected}
                className={cn(
                  "inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                  selected
                    ? "border-foreground bg-foreground text-background"
                    : "border-border hover:border-foreground",
                )}
              >
                <cat.icon className="size-4" />
                {cat.label}
                <span className="tabular-nums opacity-55">{folderCounts[cat.id] ?? 0}</span>
              </button>
            );
          })}
        </div>

        <div className="my-8 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-foreground/65" aria-live="polite">
            {isLoading ? "Loading templates…" : `${sortedTemplates.length} templates`}
          </p>
          <Select
            value={sortBy}
            onValueChange={(val: "popular" | "questions" | "newest") => setSortBy(val)}
          >
            <SelectTrigger
              aria-label="Sort templates"
              className="h-10 w-[170px] rounded-full bg-white text-sm font-medium shadow-none"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end" data-palette="golden" className="rounded-2xl">
              <SelectItem value="popular">Most popular</SelectItem>
              <SelectItem value="questions">Question count</SelectItem>
              <SelectItem value="newest">Newest first</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        ) : sortedTemplates.length > 0 ? (
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {sortedTemplates.map((tpl, i) => (
              <MarketingTemplateCard
                key={tpl.id}
                index={i}
                template={tpl}
                onPreview={handleOpenPreview}
                onUseTemplate={handleUseTemplate}
                isCloning={cloningId === tpl.id}
              />
            ))}
          </div>
        ) : (
          <div className="border-y border-border py-20 text-center">
            <h2 className="text-2xl font-semibold">No matching templates</h2>
            <p className="mt-2 text-foreground/65">Try another word or category.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("ALL");
                setSearchQuery("");
              }}
              className="mt-6 h-11 cursor-pointer rounded-full bg-brand px-6 text-sm font-semibold"
            >
              Reset filters
            </button>
          </div>
        )}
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
