"use client";

import Link from "next/link";
import {
  IconAlignLeft,
  IconArrowRight,
  IconCalendar,
  IconCheckbox,
  IconChevronDown,
  IconCircleDot,
  IconClock,
  IconFileSpreadsheet,
  IconHash,
  IconLetterCase,
  IconLink,
  IconLock,
  IconMail,
  IconPaperclip,
  IconPhone,
  IconShieldCheck,
  IconStar,
  IconToggleRight,
} from "@tabler/icons-react";
import { FeaturesBentoSection } from "~/components/landing/features-bento";
import { CtaSection } from "~/components/landing/cta-section";
import {
  CardSheet,
  Chip,
  IconTile,
  Marker,
  PageHero,
  SectionHeading,
  WhiteCard,
} from "~/components/marketing/primitives";
import { useUser } from "~/hooks/api/auth";

const FIELD_TYPES = [
  {
    name: "Rating Stars",
    desc: "1 to 5 star rating with customizable labels",
    icon: IconStar,
    tag: "CSAT / NPS",
  },
  {
    name: "Single Choice",
    desc: "Radio selection with keyboard shortcut keys (1-9)",
    icon: IconCircleDot,
    tag: "Qualification",
  },
  {
    name: "Multi-Select",
    desc: "Checkboxes for selecting multiple preferences",
    icon: IconCheckbox,
    tag: "Surveys",
  },
  {
    name: "Short Text",
    desc: "Names, job titles, and quick single-line responses",
    icon: IconLetterCase,
    tag: "Contact",
  },
  {
    name: "Long Text",
    desc: "Detailed customer feedback with auto-expanding textarea",
    icon: IconAlignLeft,
    tag: "Feedback",
  },
  {
    name: "Phone Number",
    desc: "E.164 international phone number formatting",
    icon: IconPhone,
    tag: "Leads",
  },
  {
    name: "Date Picker",
    desc: "Event RSVPs, birthdays, and calendar bookings",
    icon: IconCalendar,
    tag: "Bookings",
  },
  {
    name: "Email Input",
    desc: "RFC-compliant email validation with instant feedback",
    icon: IconMail,
    tag: "Capture",
  },
  {
    name: "File Upload",
    desc: "Resumes, screenshots, and PDF attachments",
    icon: IconPaperclip,
    tag: "Hiring",
  },
  {
    name: "Password Gate",
    desc: "Lock sensitive surveys behind access passcodes",
    icon: IconLock,
    tag: "Confidential",
  },
  {
    name: "Switch Toggle",
    desc: "Binary yes/no decisions and opt-in consent toggles",
    icon: IconToggleRight,
    tag: "Consent",
  },
  {
    name: "Website URL",
    desc: "Portfolio links, social handles, and company websites",
    icon: IconLink,
    tag: "Profiles",
  },
  {
    name: "Number / Currency",
    desc: "Budgets, quantities, and numerical metrics",
    icon: IconHash,
    tag: "Commerce",
  },
  {
    name: "Dropdown Selector",
    desc: "Long lists of countries, states, or departments",
    icon: IconChevronDown,
    tag: "Select",
  },
];

const SAFEGUARDS = [
  {
    icon: IconShieldCheck,
    title: "Password passcodes",
    text: "Gate internal employee feedback, executive surveys, and private beta forms with custom passcodes.",
  },
  {
    icon: IconClock,
    title: "Capacity & expiration",
    text: "Auto-close forms when RSVP capacity is reached or when a target closing date arrives.",
  },
  {
    icon: IconFileSpreadsheet,
    title: "Instant CSV exports",
    text: "Download clean, timestamped CSV files ready to open in Excel, Google Sheets, or your CRM.",
  },
];

export function FeaturesView() {
  const { user } = useUser();
  const ctaHref = user ? "/dashboard" : "/signup";

  return (
    <div>
      <PageHero
        eyebrow="Features"
        title={
          <>
            Everything you need for <Marker>effortless forms</Marker> and zero drop-off.
          </>
        }
        lead="Design conversational surveys, print high-resolution QR codes, configure webhooks, and export verified datasets."
      >
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href={ctaHref}
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-7 text-sm font-semibold text-background transition-transform hover:scale-[1.02] active:scale-[0.99]"
          >
            {user ? "Open your dashboard" : "Start building for free"}
            <IconArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/templates"
            className="inline-flex h-12 items-center rounded-full bg-white/80 px-6 text-sm font-medium text-foreground transition-colors hover:bg-white"
          >
            Explore templates
          </Link>
        </div>
      </PageHero>

      {/* 14 field types */}
      <section className="mx-auto mt-20 max-w-6xl px-4 sm:px-6 md:mt-28 lg:px-8">
        <SectionHeading
          eyebrow="Question types"
          title="14 field types for every form requirement"
          lead="Drag, drop, and configure questions with real-time validation rules and responsive mobile viewports."
        />
        <CardSheet className="mt-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {FIELD_TYPES.map((f) => (
              <WhiteCard key={f.name} className="flex flex-col p-5 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <IconTile icon={f.icon} className="size-10 rounded-lg" />
                  <Chip>{f.tag}</Chip>
                </div>
                <h3 className="mt-4 font-semibold">{f.name}</h3>
                <p className="mt-1 text-sm leading-relaxed text-foreground/70">{f.desc}</p>
              </WhiteCard>
            ))}
          </div>
        </CardSheet>
      </section>

      <FeaturesBentoSection />

      {/* Safeguards */}
      <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6 lg:px-8">
        <CardSheet>
          <div className="grid gap-3 md:grid-cols-3">
            {SAFEGUARDS.map((s) => (
              <WhiteCard key={s.title}>
                <IconTile icon={s.icon} />
                <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground/70">{s.text}</p>
              </WhiteCard>
            ))}
          </div>
        </CardSheet>
      </section>

      <CtaSection />
    </div>
  );
}
