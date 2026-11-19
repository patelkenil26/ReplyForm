"use client";

import { useState } from "react";
import { IconChevronDown } from "@tabler/icons-react";
import { cn } from "~/lib/utils";
import { CardSheet, SectionHeading } from "~/components/marketing/primitives";

const FAQS = [
  {
    q: "What is ChaiForm?",
    a: "ChaiForm is a drag-and-drop form builder. You create a form, share it with a link, QR code or embed, and collect responses in a clean dashboard where you can search, filter and export them.",
  },
  {
    q: "Is it free?",
    a: "Yes. You can sign up and start building without a credit card. While ChaiForm is in beta, each workspace can have up to 14 active forms — archive an older form to free up a slot.",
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
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 md:py-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          align="center"
          eyebrow="FAQ"
          title="Frequently asked questions"
          lead="Everything you need to know about ChaiForm, limits, and data collection."
        />

        <CardSheet className="mt-12 space-y-2">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={faq.q} className="overflow-hidden rounded-2xl bg-card">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 p-5 text-left"
                >
                  <span className="font-semibold">{faq.q}</span>
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full transition-colors duration-200",
                      isOpen ? "bg-foreground text-background" : "bg-secondary text-foreground",
                    )}
                  >
                    <IconChevronDown
                      className={cn(
                        "size-4 transition-transform duration-300",
                        isOpen && "rotate-180",
                      )}
                    />
                  </span>
                </button>

                <div
                  className={cn(
                    "grid transition-[grid-template-rows] duration-300 ease-out",
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 leading-relaxed text-foreground/70">{faq.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </CardSheet>
      </div>
    </section>
  );
}
