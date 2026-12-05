"use client";

import { Feature } from "~/components/common/feature";

import {
  IconAlignLeft,
  IconCalendar,
  IconCheckbox,
  IconChevronDown,
  IconCircleDot,
  IconClock,
  IconHash,
  IconLetterCase,
  IconLink,
  IconMail,
  IconPassword,
  IconPhone,
  IconStar,
  IconToggleRight,
} from "@tabler/icons-react";
import { CtaSection } from "~/components/landing/cta-section";
import {
  ButtonLink,
  CONTAINER,
  Marker,
  PageHero,
  SectionHeading,
} from "~/components/marketing/primitives";
import { useUser } from "~/hooks/api/auth";
import { cn } from "~/lib/utils";

const GROUPS = [
  {
    name: "Write",
    types: [
      { name: "Short text", icon: IconLetterCase },
      { name: "Long text", icon: IconAlignLeft },
      { name: "Number", icon: IconHash },
      { name: "Password", icon: IconPassword },
    ],
  },
  {
    name: "Contact",
    types: [
      { name: "Email", icon: IconMail },
      { name: "Phone", icon: IconPhone },
      { name: "Website", icon: IconLink },
    ],
  },
  {
    name: "Choose",
    types: [
      { name: "Single choice", icon: IconCircleDot },
      { name: "Multiple choice", icon: IconCheckbox },
      { name: "Dropdown", icon: IconChevronDown },
      { name: "Yes / No", icon: IconToggleRight },
    ],
  },
  {
    name: "Measure",
    types: [
      { name: "Star rating", icon: IconStar },
      { name: "Date", icon: IconCalendar },
      { name: "Time", icon: IconClock },
    ],
  },
];

const CHAPTERS = [
  {
    title: "Make it yours",
    lead: "The form should look like it belongs to you.",
    items: [
      ["Themes", "Start from a ready-made theme, or set background, text and accent colours."],
      [
        "Welcome screen",
        "Open with a title, a short note, the time it takes and your own button text.",
      ],
      ["Thank-you screen", "Write the closing message, add a button or redirect people onwards."],
      ["Your branding", "Change the submit button text and hide the ReplyForm badge."],
    ],
  },
  {
    title: "Stay in control",
    lead: "Decide who can answer, and for how long.",
    items: [
      ["Password", "Only people with the password can open the form."],
      ["Close date", "The form stops accepting answers on the date you set."],
      ["Response limit", "Close automatically once enough people have answered."],
      ["Publish and archive", "Take a form offline any time without losing its answers."],
    ],
  },
  {
    title: "Share and collect",
    lead: "Get the form out, then get the answers back.",
    items: [
      ["Custom link", "Choose a short, readable address for your form."],
      ["QR code", "Download as PNG or SVG for print."],
      ["Embeds", "Inline, popup or floating button on your own site."],
      ["Export", "Search and filter responses, then download CSV or JSON."],
    ],
  },
];

export function FeaturesView() {
  const { user } = useUser();

  return (
    <div>
      <PageHero
        eyebrow="Features"
        title={
          <>
            Small tool. <Marker>Serious forms.</Marker>
          </>
        }
        lead="Everything from the first question to the final export, without a wall of settings."
      >
        <Feature name="signups" always={Boolean(user)}>
          <ButtonLink href={user ? "/dashboard" : "/signup"} tone="yellow" arrow>
            {user ? "Open your dashboard" : "Start building free"}
          </ButtonLink>
        </Feature>
      </PageHero>

      <section className="py-24 md:py-32">
        <div className={CONTAINER}>
          <SectionHeading eyebrow="Question types" title="14 ways to ask." />
          <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {GROUPS.map((group) => (
              <div key={group.name} className="reveal">
                <h3 className="border-b-4 border-foreground pb-3 text-2xl font-semibold">
                  {group.name}
                </h3>
                <ul>
                  {group.types.map((t) => (
                    <li
                      key={t.name}
                      className="group flex items-center gap-3 border-b border-border py-4 font-medium transition-all hover:pl-3"
                    >
                      <span className="flex size-9 items-center justify-center rounded-full bg-secondary transition-colors group-hover:bg-brand">
                        <t.icon className="size-4" />
                      </span>
                      {t.name}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {CHAPTERS.map((chapter, i) => (
        <section
          key={chapter.title}
          className={cn("py-24 md:py-28", i === 1 ? "ink-section" : "border-t border-border")}
        >
          <div className={cn(CONTAINER, "grid gap-12 lg:grid-cols-[1fr_1.5fr]")}>
            <SectionHeading
              className="lg:sticky lg:top-32 lg:self-start"
              title={chapter.title}
              lead={chapter.lead}
            />
            <dl className="grid gap-x-10 gap-y-12 sm:grid-cols-2">
              {chapter.items.map(([title, text]) => (
                <div key={title} className="reveal">
                  <dt className="text-xl font-semibold">
                    <span aria-hidden className="mb-4 block size-3 rounded-full bg-brand" />
                    {title}
                  </dt>
                  <dd className="mt-2 leading-relaxed opacity-70">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      ))}

      <CtaSection />
    </div>
  );
}
