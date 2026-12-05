import {
  IconLayoutGrid,
  IconLock,
  IconPalette,
  IconQrcode,
  IconTable,
  IconTemplate,
} from "@tabler/icons-react";
import { ButtonLink, CONTAINER, SectionHeading } from "~/components/marketing/primitives";
import { cn } from "~/lib/utils";

const FEATURES = [
  {
    title: "Visual builder",
    icon: IconLayoutGrid,
    text: "Add, reorder and edit questions with a live preview beside you.",
  },
  {
    title: "Themes",
    icon: IconPalette,
    text: "Ready-made looks, or your own background, text and accent colours.",
  },
  {
    title: "Link, QR and embed",
    icon: IconQrcode,
    text: "A clean public link, a print-ready QR code and an embed snippet.",
  },
  {
    title: "Access controls",
    icon: IconLock,
    text: "Passwords, close dates, response caps and custom links.",
  },
  {
    title: "Responses table",
    icon: IconTable,
    text: "Search, filter, open any answer and export to CSV or JSON.",
  },
  {
    title: "Templates",
    icon: IconTemplate,
    text: "Clone a public template and edit it instead of starting blank.",
  },
];

export function FeaturesGridSection() {
  return (
    <section id="features" className="scroll-mt-20 py-24 md:py-32">
      <div className={CONTAINER}>
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading eyebrow="Features" title="The essentials, done properly." />
          <ButtonLink href="/features" tone="outline" arrow>
            All features
          </ButtonLink>
        </div>
        <ul className="mt-14 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <li
              key={f.title}
              className={cn(
                "reveal group relative border-t border-foreground/20 pb-12 pt-6",
                "before:absolute before:-top-px before:left-0 before:h-[3px] before:w-10 before:bg-brand before:transition-all before:duration-500 hover:before:w-full",
              )}
            >
              <f.icon className="size-8 stroke-[1.5] transition-transform group-hover:-translate-y-1" />
              <h3 className="mt-6 text-xl font-semibold">{f.title}</h3>
              <p className="mt-2 leading-relaxed text-foreground/70">{f.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
