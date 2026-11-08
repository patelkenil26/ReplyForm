"use client";

import { useState } from "react";
import { IconChevronDown } from "@tabler/icons-react";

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

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section
      id="faq"
      className="py-20 md:py-28 relative bg-background text-foreground border-t border-border/40"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
            Everything you need to know about ChaiForm, limits, and conversational data collection.
          </p>
        </div>

        {/* Animated Accordion List */}
        <div className="space-y-3.5">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            const indexFormatted = String(idx + 1).padStart(2, "0");

            return (
              <div
                key={faq.q}
                className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                  isOpen
                    ? "border-lime-600/40 dark:border-[#CCFF00]/50 bg-gradient-to-b from-primary/[0.05] via-card to-card shadow-xl ring-1 ring-lime-600/20 dark:ring-[#CCFF00]/20"
                    : "border-border/70 bg-card hover:border-border hover:bg-muted/30"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  aria-expanded={isOpen}
                  className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 cursor-pointer select-none group"
                >
                  <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                    <span
                      className={`font-mono text-xs font-bold shrink-0 transition-colors duration-200 ${
                        isOpen
                          ? "text-lime-800 dark:text-[#CCFF00]"
                          : "text-muted-foreground/60 group-hover:text-foreground"
                      }`}
                    >
                      {indexFormatted}
                    </span>
                    <span
                      className={`font-semibold text-sm sm:text-base tracking-tight transition-colors duration-200 ${
                        isOpen
                          ? "text-foreground"
                          : "text-foreground/90 group-hover:text-foreground"
                      }`}
                    >
                      {faq.q}
                    </span>
                  </div>

                  {/* Smooth Spring Icon Pill */}
                  <div
                    className={`size-8 rounded-xl flex items-center justify-center shrink-0 border transition-all duration-300 ${
                      isOpen
                        ? "bg-lime-600 dark:bg-[#CCFF00] text-white dark:text-[#0A0B0D] border-lime-600 dark:border-[#CCFF00] rotate-180 shadow-md"
                        : "bg-muted border-border text-muted-foreground group-hover:border-border/80 group-hover:text-foreground"
                    }`}
                  >
                    <IconChevronDown className="size-4 transition-transform duration-300" />
                  </div>
                </button>

                {/* Animated CSS Grid Accordion Container (0fr -> 1fr interpolation) */}
                <div
                  className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div
                      className={`px-5 pb-5 sm:px-6 sm:pb-6 text-xs sm:text-sm text-muted-foreground leading-relaxed border-t transition-opacity duration-300 pt-4 pl-12 sm:pl-14 ${
                        isOpen ? "opacity-100 border-border/60" : "opacity-0 border-transparent"
                      }`}
                    >
                      {faq.a}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
