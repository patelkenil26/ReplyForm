import {
  IconLayoutGrid,
  IconLock,
  IconPalette,
  IconQrcode,
  IconTable,
  IconTemplate,
} from "@tabler/icons-react";

const FEATURES = [
  {
    title: "Visual builder",
    icon: IconLayoutGrid,
    text: "Add, reorder and edit questions on a canvas, with a live preview of what respondents will see.",
  },
  {
    title: "Themes",
    icon: IconPalette,
    text: "Start from eight ready-made themes or set your own background, text and accent colors.",
  },
  {
    title: "Link, QR and embed",
    icon: IconQrcode,
    text: "Every form gets a clean public link, a print-ready QR code and an embed snippet for your site.",
  },
  {
    title: "Access controls",
    icon: IconLock,
    text: "Protect a form with a password, set a close date, cap the number of responses or choose a custom URL.",
  },
  {
    title: "Responses table",
    icon: IconTable,
    text: "Search and filter submissions, open any response in detail, and export to CSV or JSON.",
  },
  {
    title: "Templates",
    icon: IconTemplate,
    text: "Clone a public template into your workspace and edit it, so you never start from nothing.",
  },
];

export function FeaturesGridSection() {
  return (
    <section id="features" className="scroll-mt-16 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <p className="inline-flex items-center rounded-full bg-brand px-3 py-1 text-xs font-bold text-brand-ink">
          Features
        </p>
        <h2 className="mt-5 max-w-2xl text-balance text-4xl font-semibold leading-[1.05] sm:text-5xl">
          The essentials, done properly.
        </h2>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-foreground/70">
          Everything you need to collect answers, without a wall of settings to wade through.
        </p>
        <dl className="mt-12 grid gap-3 rounded-[2rem] bg-secondary p-3 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-3xl bg-card p-6 sm:p-7">
              <span className="flex size-11 items-center justify-center rounded-xl bg-foreground text-brand">
                <f.icon className="size-5" />
              </span>
              <dt className="mt-5 text-lg font-semibold">{f.title}</dt>
              <dd className="mt-2 leading-relaxed text-foreground/70">{f.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
