import type { ReactNode } from "react";
import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { cn } from "~/lib/utils";

/**
 * Design language for the public marketing pages: warm off-white, deep ink and one bright yellow.
 * Light and black bands alternate. Prefer hairline rules, big type and open space over boxes,
 * and give each section its own layout.
 */

export const CONTAINER = "mx-auto w-full max-w-6xl px-5 sm:px-8";

/** Short yellow rule + label above a heading. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-center gap-3 text-sm font-semibold", className)}>
      <span aria-hidden className="h-1 w-8 rounded-full bg-brand" />
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", className)}>
      {eyebrow && <Eyebrow className="mb-5">{eyebrow}</Eyebrow>}
      <h2 className="text-balance text-4xl font-semibold leading-[1.04] sm:text-5xl">{title}</h2>
      {lead && <p className="mt-5 text-lg leading-relaxed opacity-70">{lead}</p>}
    </div>
  );
}

/** Yellow swipe under part of a heading. */
export function Marker({ children }: { children: ReactNode }) {
  return (
    <span className="relative isolate whitespace-nowrap">
      <span
        aria-hidden
        className="absolute inset-x-[-0.08em] bottom-[0.06em] -z-10 h-[0.34em] -rotate-1 rounded-full bg-brand"
      />
      {children}
    </span>
  );
}

const BUTTON_TONES = {
  ink: "bg-foreground text-background hover:bg-foreground/85",
  yellow: "bg-brand text-brand-ink hover:bg-brand-hover",
  outline: "border border-current/25 hover:border-current",
};

export function ButtonLink({
  href,
  children,
  tone = "ink",
  arrow,
  className,
}: {
  href: string;
  children: ReactNode;
  tone?: keyof typeof BUTTON_TONES;
  arrow?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-semibold transition-colors",
        BUTTON_TONES[tone],
        className,
      )}
    >
      {children}
      {arrow && (
        <IconArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
      )}
    </Link>
  );
}

/** Top of every inner page: large left-aligned headline, lead and actions beside it. */
export function PageHero({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  lead: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="relative isolate overflow-hidden border-b border-border">
      <div aria-hidden className="dot-grid absolute inset-0 -z-10" />
      <div className={cn(CONTAINER, "pb-14 pt-16 md:pb-20 md:pt-24")}>
        <Eyebrow className="animate-rise mb-6">{eyebrow}</Eyebrow>
        <h1 className="animate-rise max-w-4xl text-balance text-5xl font-semibold leading-[1] sm:text-7xl">
          {title}
        </h1>
        <div className="animate-rise mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p className="max-w-xl text-lg leading-relaxed text-foreground/70">{lead}</p>
          {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
        </div>
      </div>
    </header>
  );
}
