const STEPS = [
  {
    title: "Build",
    text: "Drag in questions, reorder them and pick a theme. Fourteen question types cover text, choices, ratings, dates and more, with a live preview before you publish.",
  },
  {
    title: "Share",
    text: "Send the link, print the QR code, or embed it on your site. Add a password, a close date or a response limit when a form needs one.",
  },
  {
    title: "Review",
    text: "Responses land in a searchable table the moment they are submitted. Filter by date, open any answer in full, and export to CSV or JSON.",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="scroll-mt-16 border-t border-border py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 className="max-w-3xl text-balance text-4xl font-semibold leading-[1.05] sm:text-5xl">
          From a blank page to live responses in minutes.
        </h2>
        <ol className="mt-14 grid gap-4 md:grid-cols-3">
          {STEPS.map((step) => (
            <li
              key={step.title}
              className="rounded-2xl border border-border bg-card p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] transition-colors hover:border-lime-500/40"
            >
              <h3 className="text-2xl font-semibold text-lime-700 dark:text-[#ccff00]">
                {step.title}
              </h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
