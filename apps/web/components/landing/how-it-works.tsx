import { CONTAINER, SectionHeading } from "~/components/marketing/primitives";
import { cn } from "~/lib/utils";

const STEPS = [
  {
    title: "Build it",
    text: "Drag questions into order, pick a theme and preview exactly what people will see before you publish.",
    detail: "14 question types · themes · live preview",
  },
  {
    title: "Share it",
    text: "Send the link, print the QR code or embed it on your site. Add a password, a close date or a response limit when you need one.",
    detail: "Link · QR code · embed",
  },
  {
    title: "Read it",
    text: "Responses appear in a searchable table. Filter by date, open any answer in full and export when you want it elsewhere.",
    detail: "Search · filter · CSV and JSON",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="scroll-mt-20 py-24 md:py-32">
      <div className={cn(CONTAINER, "grid gap-12 lg:grid-cols-[1fr_1.3fr]")}>
        <SectionHeading
          className="lg:sticky lg:top-32 lg:self-start"
          eyebrow="How it works"
          title="Three steps, start to answers."
          lead="No setup guide needed. If you can write a question, you can ship a form."
        />
        <ol>
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className="reveal group flex gap-6 border-t border-border py-10 sm:gap-10"
            >
              <span className="text-6xl font-bold leading-none text-transparent transition-colors [-webkit-text-stroke:1.5px_var(--foreground)] group-hover:text-brand sm:text-8xl">
                {i + 1}
              </span>
              <div>
                <h3 className="text-2xl font-semibold sm:text-3xl">{step.title}</h3>
                <p className="mt-3 leading-relaxed text-foreground/70">{step.text}</p>
                <p className="mt-4 text-sm font-semibold">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
