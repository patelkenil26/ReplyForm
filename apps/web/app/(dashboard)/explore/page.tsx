"use client";

import { Feature } from "~/components/common/feature";

import { PageHeader } from "~/components/common/page-header";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconSearch,
  IconCompass,
  IconPlus,
  IconX,
  IconChartBar,
  IconMessageDots,
  IconCalendarEvent,
  IconBriefcase,
  IconBrain,
  IconForms,
} from "@tabler/icons-react";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Card } from "~/components/ui/card";
import { Skeleton } from "~/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import type { PublicTemplateItem } from "~/components/templates/template-card";
import { MarketingTemplateCard } from "~/components/marketing/template-card";
import { TemplatePreviewSheet } from "~/components/templates/template-preview-sheet";
import { useListForms, useListPublicForms, useUseTemplate } from "~/hooks/api/form";
import { useUser } from "~/hooks/api/auth";
import { getSafeErrorMessage } from "~/lib/error";
import { landingTheme } from "~/config/landing-theme";

interface CategoryDefinition {
  id: string;
  name: string;
  icon: typeof IconCompass;
  description: string;
}

const TEMPLATE_CATEGORIES: CategoryDefinition[] = [
  {
    id: "ALL",
    name: "All Templates",
    icon: IconCompass,
    description: "Browse all curated community templates",
  },
  {
    id: "SURVEYS",
    name: "Surveys & NPS",
    icon: IconChartBar,
    description: "CSAT, NPS & community questionnaires",
  },
  {
    id: "FEEDBACK",
    name: "Feedback",
    icon: IconMessageDots,
    description: "User sentiment & feature requests",
  },
  {
    id: "EVENTS",
    name: "Events & RSVPs",
    icon: IconCalendarEvent,
    description: "Conferences, meetups & workshops",
  },
  {
    id: "APPLICATIONS",
    name: "Job Applications",
    icon: IconBriefcase,
    description: "Candidate screening & portfolios",
  },
  {
    id: "QUIZZES",
    name: "Quizzes",
    icon: IconBrain,
    description: "Technical assessments & skills tests",
  },
  {
    id: "GENERAL",
    name: "General Forms",
    icon: IconForms,
    description: "Contact inquiries & multi-purpose forms",
  },
];

export default function DashboardExplorePage() {
  return (
    <Feature name="publicTemplates" redirectTo="/dashboard">
      <TemplatesGallery />
    </Feature>
  );
}

function TemplatesGallery() {
  const router = useRouter();
  const { user } = useUser();
  const { forms } = useListForms();
  const { applyTemplateAsync } = useUseTemplate();

  const [selectedFolder, setSelectedFolder] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Arrive pre-filtered when coming from the global search (/explore?q=...)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setSearchQuery(q);
  }, []);
  const [sortBy, setSortBy] = useState<"popular" | "questions" | "newest">("popular");
  const [cloningId, setCloningId] = useState<string | null>(null);

  // In-app preview sheet state
  const [previewTemplate, setPreviewTemplate] = useState<PublicTemplateItem | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  // Fetch all public templates once with 5m cache
  const { publicForms: allPublicForms, isLoading: isAllLoading } = useListPublicForms();
  const allForms = useMemo(
    () => (allPublicForms as PublicTemplateItem[] | undefined) ?? [],
    [allPublicForms],
  );

  // Count items per category
  const folderCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: allForms.length };
    for (const form of allForms) {
      const cat = form.category?.toUpperCase() || "GENERAL";
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return counts;
  }, [allForms]);

  // Filter forms by selected folder and search query
  const filteredForms = useMemo(() => {
    let list = allForms;
    if (selectedFolder !== "ALL") {
      list = list.filter((f) => (f.category?.toUpperCase() || "GENERAL") === selectedFolder);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (f) =>
          f.title?.toLowerCase().includes(q) ||
          f.description?.toLowerCase().includes(q) ||
          f.category?.toLowerCase().includes(q),
      );
    }
    return list;
  }, [allForms, selectedFolder, searchQuery]);

  // Sort filtered templates
  const sortedForms = useMemo(() => {
    return [...filteredForms].sort((a, b) => {
      if (sortBy === "popular") {
        return (b.views ?? 0) - (a.views ?? 0);
      }
      if (sortBy === "questions") {
        return (b.fieldsCount ?? 0) - (a.fieldsCount ?? 0);
      }
      return new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime();
    });
  }, [filteredForms, sortBy]);

  const handleOpenPreview = (tpl: PublicTemplateItem) => {
    setPreviewTemplate(tpl);
    setPreviewOpen(true);
  };

  const handleUseTemplate = async (templateId: string) => {
    if (!user) {
      toast.info("Please sign in to clone this template to your workspace");
      router.push(`/login?redirect=/explore`);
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

  const activeCategoryMeta =
    TEMPLATE_CATEGORIES.find((c) => c.id === selectedFolder) || TEMPLATE_CATEGORIES[0];

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full animate-in fade-in duration-300">
      <PageHeader
        title="Templates"
        description="Preview a ready-made form, then make it yours in one click."
        actions={
          <Feature name="formCreation">
            <Button asChild className={`h-11 gap-1.5 px-6 text-sm ${landingTheme.primaryButton}`}>
              <Link href="/forms?new=1">
                <IconPlus className="size-4" />
                Start from blank
              </Link>
            </Button>
          </Feature>
        }
      />

      {/* Search + sort */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <IconSearch className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`h-10 rounded-full border-border/70 bg-card pl-9 pr-9 text-sm ${landingTheme.inputFocus}`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <IconX className="size-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">Sort by</span>
          <Select
            value={sortBy}
            onValueChange={(val: "popular" | "questions" | "newest") => setSortBy(val)}
          >
            <SelectTrigger
              className={`h-10 w-[160px] rounded-full border-border/70 bg-card text-sm ${landingTheme.inputFocus}`}
            >
              <SelectValue placeholder="Sort templates" />
            </SelectTrigger>
            <SelectContent align="end" className="border-border/70 bg-card">
              <SelectItem value="popular" className="cursor-pointer text-sm">
                Most popular
              </SelectItem>
              <SelectItem value="questions" className="cursor-pointer text-sm">
                Most questions
              </SelectItem>
              <SelectItem value="newest" className="cursor-pointer text-sm">
                Newest
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Category pills */}
      <div className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1">
        {TEMPLATE_CATEGORIES.map((cat) => {
          const isSelected = selectedFolder === cat.id;
          const count = folderCounts[cat.id] ?? 0;
          const CatIcon = cat.icon;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedFolder(cat.id)}
              title={cat.description}
              className={`inline-flex shrink-0 cursor-pointer select-none items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                isSelected
                  ? "bg-foreground text-background dark:bg-brand dark:text-brand-ink font-semibold"
                  : "bg-card text-foreground/75 hover:bg-secondary hover:text-foreground border border-border/60"
              }`}
            >
              <CatIcon className="size-4" />
              <span>{cat.name}</span>
              <span className="text-xs tabular-nums opacity-70">{isAllLoading ? "" : count}</span>
            </button>
          );
        })}
      </div>

      <p className="-mt-2 text-sm text-muted-foreground">
        {isAllLoading
          ? "Loading templates..."
          : `${sortedForms.length} template${sortedForms.length === 1 ? "" : "s"}${
              searchQuery ? ` matching "${searchQuery}"` : ""
            }`}
      </p>

      {/* 4. Templates Grid */}
      {isAllLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4.5 sm:gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-border/60 bg-card p-5 space-y-4">
              <div className="flex justify-between">
                <Skeleton className="h-5 w-24 rounded-md" />
                <Skeleton className="h-4 w-12 rounded-full" />
              </div>
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-10 w-full" />
              <div className="flex gap-2 pt-2 border-t border-border/40">
                <Skeleton className="h-8 flex-1 rounded-xl" />
                <Skeleton className="h-8 flex-1 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      ) : sortedForms.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4.5 sm:gap-5">
          {sortedForms.map((tpl, index) => (
            <MarketingTemplateCard
              index={index}
              key={tpl.id}
              template={tpl}
              onPreview={handleOpenPreview}
              onUseTemplate={handleUseTemplate}
              isCloning={cloningId === tpl.id}
            />
          ))}
        </div>
      ) : (
        <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed rounded-2xl bg-secondary/30">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-muted mb-3 text-muted-foreground">
            <IconCompass className="size-6" />
          </div>
          <h3 className="text-base font-bold text-foreground">No templates found</h3>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground leading-relaxed">
            Nothing matches &ldquo;{activeCategoryMeta?.name}&rdquo;
            {searchQuery ? ` and "${searchQuery}"` : ""}. Try another category or search term.
          </p>
          <div className="mt-4 flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedFolder("ALL");
                setSearchQuery("");
              }}
              className="text-xs"
            >
              Clear filters
            </Button>
            <Button size="sm" asChild className={`text-sm gap-1.5 ${landingTheme.primaryButton}`}>
              <Link href="/forms">
                <IconPlus className="size-3.5" />
                <span>Start from blank</span>
              </Link>
            </Button>
          </div>
        </Card>
      )}

      {/* 5. In-App Template Preview Sheet */}
      <TemplatePreviewSheet
        template={previewTemplate}
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        onUseTemplate={handleUseTemplate}
        isCloning={cloningId === previewTemplate?.id}
      />
    </div>
  );
}
