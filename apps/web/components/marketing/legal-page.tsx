import type { ReactNode } from "react";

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

/** Shared layout for Terms and Privacy: sticky contents on the left, readable card on the right. */
export function LegalPage({ eyebrow, title, updated, intro, sections }: LegalPageProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-14 sm:px-6 md:pt-20 lg:px-8">
      <header className="max-w-3xl">
        <p className="inline-flex items-center rounded-full bg-brand px-3 py-1 text-xs font-bold text-brand-ink">
          {eyebrow}
        </p>
        <h1 className="mt-5 text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
          {title}
        </h1>
        <p className="mt-4 text-sm text-muted-foreground">{updated}</p>
        {intro && <p className="mt-5 text-lg leading-relaxed text-foreground/75">{intro}</p>}
      </header>

      <div className="mt-12 grid gap-6 lg:grid-cols-[14rem_1fr] lg:gap-10">
        <nav aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-24">
            <p className="text-xs font-semibold text-muted-foreground">On this page</p>
            <ol className="mt-3 space-y-1">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="flex gap-2 rounded-lg px-2 py-1.5 text-sm text-foreground/70 transition-colors hover:bg-secondary hover:text-foreground"
                  >
                    <span className="tabular-nums text-muted-foreground">{i + 1}.</span>
                    <span>{s.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <div className="rounded-[2rem] bg-secondary p-3">
          <div className="divide-y divide-border rounded-3xl bg-card px-6 sm:px-10">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-24 space-y-3 py-8">
                <h2 className="text-xl font-semibold">
                  <span className="mr-2 tabular-nums text-muted-foreground">{i + 1}.</span>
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
    </div>
  );
}
