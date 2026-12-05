"use client";

import { useState } from "react";
import { IconPlus } from "@tabler/icons-react";
import { cn } from "~/lib/utils";

/** Hairline-separated questions, one open at a time. */
export function Accordion({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="border-t border-border">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q} className="border-b border-border">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left"
            >
              <span className="text-lg font-semibold">{item.q}</span>
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full transition-all duration-300",
                  isOpen ? "rotate-45 bg-brand text-brand-ink" : "bg-secondary",
                )}
              >
                <IconPlus className="size-4" />
              </span>
            </button>
            <div
              className={cn(
                "grid transition-[grid-template-rows,visibility] duration-300 ease-out",
                isOpen ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]",
              )}
            >
              <div className="overflow-hidden">
                <p className="max-w-2xl pb-6 leading-relaxed text-foreground/70">{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
