import type { ComponentType, ReactNode } from "react";
import { cn } from "~/lib/utils";

/**
 * Design language for every public marketing page ("golden"):
 *   - grey page, white cards sitting on a soft grey sheet
 *   - black ink for text, buttons and icon tiles; golden yellow only as the accent
 *   - cream -> gold gradient panels for hero / CTA / product visuals
 *   - small yellow eyebrow pill above section headings, grey chips for tags
 * Keep new marketing UI on these primitives so the pages stay consistent.
 */

/** Small yellow label above a heading. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "inline-flex items-center rounded-full bg-brand px-3 py-1 text-xs font-bold text-brand-ink",
        className,
      )}
    >
      {children}
    </p>
  );
}

/** Section heading: eyebrow + title + lead. */
export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" && "mx-auto text-center", "max-w-3xl", className)}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className="mt-5 text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
        {title}
      </h2>
      {lead && <p className="mt-4 text-lg leading-relaxed text-foreground/70">{lead}</p>}
    </div>
  );
}

/** Highlighter-marker emphasis used inside headings. */
export function Marker({ children }: { children: ReactNode }) {
  return (
    <span className="relative whitespace-nowrap">
      <span
        aria-hidden
        className="absolute inset-x-[-0.12em] bottom-[0.04em] top-[0.42em] -z-10 -rotate-[1.2deg] rounded-[0.18em] bg-brand"
      />
      {children}
    </span>
  );
}

/** Cream -> gold hero panel at the top of every inner page. */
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
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
      <section className="gold-panel rounded-[2rem] px-6 py-14 text-center sm:px-12 md:py-20">
        <p className="inline-flex items-center rounded-full bg-foreground px-3 py-1 text-xs font-bold text-background">
          {eyebrow}
        </p>
        <h1 className="mx-auto mt-6 max-w-4xl text-balance text-4xl font-semibold leading-[1.04] tracking-tight text-foreground sm:text-6xl">
          {title}
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-balance text-lg leading-relaxed text-foreground/75 sm:text-xl">
          {lead}
        </p>
        {children && <div className="mt-9">{children}</div>}
      </section>
    </div>
  );
}

/** Soft grey sheet that holds white cards. */
export function CardSheet({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-[2rem] bg-secondary p-3", className)}>{children}</div>;
}

/** White card used inside a CardSheet (or on the page). */
export function WhiteCard({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-3xl bg-card p-6 sm:p-7", className)}>{children}</div>;
}

/** Black tile with a yellow icon. */
export function IconTile({
  icon: Icon,
  className,
}: {
  icon: ComponentType<{ className?: string }>;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-xl bg-foreground text-brand",
        className,
      )}
    >
      <Icon className="size-5" />
    </span>
  );
}

/** Small grey tag. */
export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-foreground/80",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Pill-shaped segmented control: active = black, inactive = transparent. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  className,
  tone = "light",
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: ReactNode }[];
  className?: string;
  tone?: "light" | "grey";
}) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex flex-wrap items-center gap-1 rounded-full p-1",
        tone === "light" ? "bg-card" : "bg-secondary",
        className,
      )}
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
            value === o.value
              ? "bg-foreground text-background"
              : "text-foreground/70 hover:bg-secondary hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
