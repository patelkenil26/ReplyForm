import { IconChartBar, IconPencil, IconShare3 } from "@tabler/icons-react";

const STEPS = [
  {
    title: "Build",
    icon: IconPencil,
    text: "Drag in questions, reorder them and pick a theme. Fourteen question types cover text, choices, ratings, dates and more, with a live preview before you publish.",
    chips: ["14 question types", "8 themes", "Live preview"],
  },
  {
    title: "Share",
    icon: IconShare3,
    text: "Send the link, print the QR code, or embed it on your site. Add a password, a close date or a response limit when a form needs one.",
    chips: ["Link", "QR code", "Embed"],
  },
  {
    title: "Review",
    icon: IconChartBar,
    text: "Responses land in a searchable table the moment they are submitted. Filter by date, open any answer in full, and export to CSV or JSON.",
    chips: ["Search", "Filter", "CSV / JSON"],
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="scroll-mt-16 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <p className="inline-flex items-center rounded-full bg-brand px-3 py-1 text-xs font-bold text-brand-ink">
          How it works
        </p>
        <h2 className="mt-5 max-w-3xl text-balance text-4xl font-semibold leading-[1.05] sm:text-5xl">
          From a blank page to live responses in minutes.
        </h2>
        <ol className="mt-12 grid gap-3 rounded-[2rem] bg-secondary p-3 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex flex-col rounded-3xl bg-card p-6 sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-xl bg-foreground text-brand">
                  <step.icon className="size-5" />
                </span>
                <h3 className="text-xl font-semibold">{step.title}</h3>
                <span className="ml-auto text-sm font-semibold text-muted-foreground">
                  0{i + 1}
                </span>
              </div>
              <p className="mt-5 leading-relaxed text-foreground/70">{step.text}</p>
              <div className="mt-auto flex flex-wrap gap-1.5 pt-6">
                {step.chips.map((c) => (
                  <span
                    key={c}
                    className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-foreground/80"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
