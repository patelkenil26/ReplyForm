"use client";

import { Feature } from "~/components/common/feature";

import { IconEye, IconLoader2, IconClock, IconHelpCircle, IconPlus } from "@tabler/icons-react";
import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";
import { landingTheme } from "~/config/landing-theme";
import { getCategoryMeta } from "./template-preview-sheet";

export interface PublicTemplateItem {
  id: string;
  title: string;
  description?: string | null;
  slug?: string | null;
  category: string;
  views?: number;
  fieldsCount?: number;
  createdAt?: string | Date | null;
}

export interface TemplateCardProps {
  template: PublicTemplateItem;
  onPreview: (template: PublicTemplateItem) => void;
  onUseTemplate: (templateId: string) => Promise<void>;
  isCloning: boolean;
}

export function TemplateCard({ template, onPreview, onUseTemplate, isCloning }: TemplateCardProps) {
  const categoryMeta = getCategoryMeta(template.category);
  const CategoryIcon = categoryMeta.icon;
  const questionsCount = template.fieldsCount ?? 0;
  const estMinutes = Math.max(1, Math.round((questionsCount || 4) * 0.4));

  return (
    <Card className="group flex flex-col justify-between gap-0 rounded-2xl border border-border/60 bg-card p-5 transition-colors hover:border-foreground/25">
      <div>
        {/* Category */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-foreground/80">
            <CategoryIcon className="size-3.5" />
            {categoryMeta.label}
          </span>
        </div>

        {/* Title + description (click opens the preview) */}
        <button
          type="button"
          onClick={() => onPreview(template)}
          className="mt-3 block w-full cursor-pointer text-left"
        >
          <h3
            className="line-clamp-1 text-base font-bold text-foreground group-hover:underline"
            title={template.title}
          >
            {template.title}
          </h3>
          <p
            className="mt-1 line-clamp-2 min-h-[40px] text-sm leading-relaxed text-muted-foreground"
            title={template.description || undefined}
          >
            {template.description || "A ready-made form you can use as it is or edit."}
          </p>
        </button>

        {/* Quick facts */}
        <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5" title="Number of questions">
            <IconHelpCircle className="size-4" />
            {questionsCount} questions
          </span>
          <span className="inline-flex items-center gap-1.5" title="Estimated time to fill in">
            <IconClock className="size-4" />~{estMinutes} min
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-4 flex items-center gap-2 border-t border-border/50 pt-4">
        <Button
          variant="outline"
          onClick={() => onPreview(template)}
          className="h-9 flex-1 cursor-pointer gap-1.5 rounded-full text-sm"
          title="See all the questions in this template"
        >
          <IconEye className="size-4" />
          Preview
        </Button>

        <Feature name="formCreation">
          <Button
            onClick={() => onUseTemplate(template.id)}
            disabled={isCloning}
            className={`h-9 flex-1 gap-1.5 text-sm ${landingTheme.primaryButton}`}
            title="Copy this template into your forms"
          >
            {isCloning ? (
              <>
                <IconLoader2 className="size-4 animate-spin" />
                Adding...
              </>
            ) : (
              <>
                <IconPlus className="size-4" />
                Use template
              </>
            )}
          </Button>
        </Feature>
      </div>
    </Card>
  );
}
