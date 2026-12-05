"use client";

import { Feature } from "~/components/common/feature";

import { IconLoader2 } from "@tabler/icons-react";
import { cn } from "~/lib/utils";
import { getCategoryMeta } from "~/components/templates/template-preview-sheet";
import type { PublicTemplateItem } from "~/components/templates/template-card";

interface MarketingTemplateCardProps {
  template: PublicTemplateItem;
  index: number;
  onPreview: (template: PublicTemplateItem) => void;
  onUseTemplate: (templateId: string) => Promise<void>;
  isCloning: boolean;
}

/** Cover colours rotate so neighbouring cards never look the same. */
const COVERS = ["bg-brand", "bg-[#12100b] ring-1 ring-white/10", "bg-[#f2eee2]"];

/** Template card for the template galleries: a tinted cover with the details underneath. */
export function MarketingTemplateCard({
  template,
  index,
  onPreview,
  onUseTemplate,
  isCloning,
}: MarketingTemplateCardProps) {
  const meta = getCategoryMeta(template.category);
  const questions = template.fieldsCount ?? 0;

  return (
    <article className="group flex flex-col">
      <button
        type="button"
        onClick={() => onPreview(template)}
        aria-label={`Preview ${template.title}`}
        className={cn(
          "relative block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-3xl",
          COVERS[index % COVERS.length],
        )}
      >
        <span className="absolute inset-x-8 top-10 -bottom-4 rounded-2xl bg-white p-5 text-left text-[#12100b] shadow-[0_20px_40px_-20px_rgba(18,16,11,0.55)] transition-transform duration-300 group-hover:-translate-y-2 group-hover:-rotate-2">
          <meta.icon className="size-6" />
          <span className="mt-4 line-clamp-2 block text-lg font-semibold leading-snug">
            {template.title}
          </span>
          <span className="mt-4 block h-2 w-4/5 rounded-full bg-[#f2eee2]" />
          <span className="mt-2 block h-2 w-3/5 rounded-full bg-[#f2eee2]" />
        </span>
      </button>

      <p className="mt-5 text-xs font-semibold text-muted-foreground">
        {meta.label} · {questions} questions
      </p>
      <h2 className="mt-1.5 text-xl font-semibold leading-snug">{template.title}</h2>
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-foreground/65">
        {template.description || "A ready-made form you can edit and publish."}
      </p>

      <div className="mt-auto flex items-center gap-5 pt-5">
        <Feature name="formCreation">
          <button
            type="button"
            onClick={() => onUseTemplate(template.id)}
            disabled={isCloning}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isCloning && <IconLoader2 className="size-4 animate-spin" />}
            {isCloning ? "Copying…" : "Use template"}
          </button>
        </Feature>
        <button
          type="button"
          onClick={() => onPreview(template)}
          className="cursor-pointer text-sm font-semibold underline decoration-brand decoration-2 underline-offset-4"
        >
          Preview
        </button>
      </div>
    </article>
  );
}
