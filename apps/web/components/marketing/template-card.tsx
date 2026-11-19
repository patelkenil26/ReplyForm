"use client";

import { IconClock, IconCopy, IconEye, IconHelpCircle, IconLoader2 } from "@tabler/icons-react";
import { Chip, IconTile } from "~/components/marketing/primitives";
import { getCategoryMeta } from "~/components/templates/template-preview-sheet";
import type { PublicTemplateItem } from "~/components/templates/template-card";

interface MarketingTemplateCardProps {
  template: PublicTemplateItem;
  onPreview: (template: PublicTemplateItem) => void;
  onUseTemplate: (templateId: string) => Promise<void>;
  isCloning: boolean;
}

/** Template card for the public /templates page: gold illustration on top, details below. */
export function MarketingTemplateCard({
  template,
  onPreview,
  onUseTemplate,
  isCloning,
}: MarketingTemplateCardProps) {
  const meta = getCategoryMeta(template.category);
  const questions = template.fieldsCount ?? 0;
  const minutes = Math.max(1, Math.round((questions || 4) * 0.4));

  return (
    <article className="group flex flex-col rounded-3xl bg-card p-3">
      {/* Illustration */}
      <button
        type="button"
        onClick={() => onPreview(template)}
        aria-label={`Preview ${template.title}`}
        className="gold-panel relative block aspect-[16/9] w-full cursor-pointer overflow-hidden rounded-2xl text-left"
      >
        <span className="absolute inset-x-6 bottom-0 top-6 rounded-t-xl bg-white p-3 shadow-[0_10px_30px_-12px_rgba(60,40,0,0.5)] transition-transform duration-300 group-hover:-translate-y-1">
          <span className="block h-2.5 w-2/5 rounded-full bg-foreground" />
          <span className="mt-2.5 block h-2 w-4/5 rounded-full bg-secondary" />
          <span className="mt-1.5 block h-2 w-3/5 rounded-full bg-secondary" />
          <span className="mt-3 block h-5 w-16 rounded-full bg-brand" />
        </span>
        <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-foreground shadow-sm">
          <meta.icon className="size-3" />
          {meta.label}
        </span>
      </button>

      {/* Details */}
      <div className="flex flex-1 flex-col px-2 pb-1 pt-4">
        <div className="flex items-start gap-3">
          <IconTile icon={meta.icon} className="size-10 rounded-lg" />
          <h3
            className="line-clamp-2 cursor-pointer pt-1 text-base font-semibold leading-snug hover:underline"
            title={template.title}
            onClick={() => onPreview(template)}
          >
            {template.title}
          </h3>
        </div>

        <p className="mt-3 line-clamp-2 min-h-[40px] text-sm leading-relaxed text-foreground/70">
          {template.description ||
            "Conversational multi-field template ready for immediate deployment."}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <Chip>
            <IconHelpCircle className="size-3.5" />
            {questions} questions
          </Chip>
          <Chip>
            <IconClock className="size-3.5" />~{minutes} min
          </Chip>
          {typeof template.views === "number" && template.views > 0 && (
            <Chip>
              <IconEye className="size-3.5" />
              {template.views}
            </Chip>
          )}
        </div>

        <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
          <button
            type="button"
            onClick={() => onPreview(template)}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-secondary text-sm font-semibold text-foreground transition-colors hover:bg-secondary/70"
          >
            <IconEye className="size-4" />
            Preview
          </button>
          <button
            type="button"
            onClick={() => onUseTemplate(template.id)}
            disabled={isCloning}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-foreground text-sm font-semibold text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isCloning ? (
              <>
                <IconLoader2 className="size-4 animate-spin" />
                Cloning…
              </>
            ) : (
              <>
                <IconCopy className="size-4" />
                Use template
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
