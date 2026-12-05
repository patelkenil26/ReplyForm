import { Accordion } from "~/components/marketing/accordion";
import { CONTAINER, SectionHeading } from "~/components/marketing/primitives";
import { cn } from "~/lib/utils";

const FAQS = [
  {
    q: "What is ReplyForm?",
    a: "ReplyForm is a drag-and-drop form builder. You create a form, share it with a link, QR code or embed, and collect responses in a clean dashboard where you can search, filter and export them.",
  },
  {
    q: "Is it free?",
    a: "Yes. You can sign up and start building without a credit card. While ReplyForm is in beta, each workspace can have up to 14 active forms — archive an older form to free up a slot.",
  },
  {
    q: "Do people need an account to fill in my form?",
    a: "No. Anyone with your form link can open it and submit answers on mobile or desktop, with no login or sign-up.",
  },
  {
    q: "What kinds of questions can I add?",
    a: "14 question types: short and long text, number, email, phone, URL, date, time, yes/no, password, dropdown, single choice, multiple choice and star rating. Any question can be marked required.",
  },
  {
    q: "Can I embed a form on my own website?",
    a: "Yes. Each form comes with an embed snippet (iframe) that resizes automatically, so it blends into Next.js, Webflow, WordPress or any page that accepts HTML.",
  },
  {
    q: "Can I limit who can respond?",
    a: "Yes. You can protect a form with a password, set a close date, cap the total number of responses, or unpublish it at any time.",
  },
  {
    q: "How do I get my data out?",
    a: "Open a form’s responses page and export everything as CSV (works with Excel and Google Sheets) or JSON with one click.",
  },
  {
    q: "Can I start from a template?",
    a: "Yes. Browse the templates gallery, preview the questions, and clone one into your workspace. Then edit it however you like.",
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-20 py-24 md:py-32">
      <div className={cn(CONTAINER, "grid gap-12 lg:grid-cols-[1fr_1.5fr]")}>
        <SectionHeading
          className="lg:sticky lg:top-32 lg:self-start"
          eyebrow="FAQ"
          title="Good questions."
          lead="Limits, accounts, embeds and getting your data out."
        />
        <Accordion items={FAQS} />
      </div>
    </section>
  );
}
