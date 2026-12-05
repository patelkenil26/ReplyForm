import type { ReactNode } from "react";
import { CONTAINER, PageHero } from "~/components/marketing/primitives";
import { cn } from "~/lib/utils";

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

interface LegalPageProps {
  eyebrow: string;
  title: string;
  updated: string;
  intro?: string;
  sections: LegalSection[];
}

/** Shared layout for Terms and Privacy: sticky contents on the left, open reading column. */
export function LegalPage({ eyebrow, title, updated, intro, sections }: LegalPageProps) {
  return (
    <div>
      <PageHero eyebrow={eyebrow} title={title} lead={intro ?? updated}>
        {intro && <p className="text-sm text-muted-foreground">{updated}</p>}
      </PageHero>

      <div className={cn(CONTAINER, "grid gap-12 py-16 lg:grid-cols-[15rem_1fr] md:py-20")}>
        <nav aria-label="On this page" className="hidden lg:block">
          <ol className="sticky top-28 border-l border-border">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="-ml-px block border-l-2 border-transparent py-2 pl-4 text-sm text-foreground/60 hover:border-brand hover:text-foreground"
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="max-w-2xl">
          {sections.map((s, i) => (
            <section
              key={s.id}
              id={s.id}
              className="scroll-mt-28 border-b border-border py-9 first:pt-0"
            >
              <h2 className="mb-4 text-2xl font-semibold">
                <span className="mr-3 rounded-md bg-brand px-2 text-lg tabular-nums">{i + 1}</span>
                {s.title}
              </h2>
              <div className="space-y-3 leading-relaxed text-foreground/75 [&_a]:font-medium [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_li]:pl-1 [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
                {s.body}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
