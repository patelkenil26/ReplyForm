"use client";

import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { useUser } from "~/hooks/api/auth";
import { HeroMicroForm } from "./hero/hero-micro-form";

const CHIPS = ["14 question types", "Link & QR", "Embed", "CSV export"];

export function HeroSection() {
  const { user } = useUser();
  const ctaHref = user ? "/dashboard" : "/signup";

  return (
    <section className="relative">
      <div className="mx-auto max-w-5xl px-4 pb-10 pt-16 text-center sm:px-6 md:pt-24">
        <h1 className="animate-rise text-balance text-5xl font-semibold leading-[1.02] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
          Build forms people{" "}
          <span className="relative whitespace-nowrap">
            <span
              aria-hidden
              className="absolute inset-x-[-0.12em] bottom-[0.04em] top-[0.42em] -z-10 -rotate-[1.2deg] rounded-[0.18em] bg-brand"
            />
            enjoy filling in.
          </span>
        </h1>
        <p
          style={{ animationDelay: "120ms" }}
          className="animate-rise mx-auto mt-7 max-w-2xl text-balance text-lg leading-relaxed text-foreground/75 sm:text-xl"
        >
          Drag and drop your questions, share a link or QR code, and read every response in one
          clean dashboard.
        </p>

        <div
          style={{ animationDelay: "220ms" }}
          className="animate-rise mt-9 flex flex-wrap items-center justify-center gap-3"
        >
          <Link
            href={ctaHref}
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02] active:scale-[0.99]"
          >
            {user ? "Open your dashboard" : "Create a free form"}
            <IconArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <a
            href="#how-it-works"
            className="inline-flex h-12 items-center rounded-full bg-card px-6 text-sm font-medium text-foreground ring-1 ring-border transition-colors hover:bg-secondary"
          >
            See how it works
          </a>
        </div>
        <p
          style={{ animationDelay: "300ms" }}
          className="animate-rise mt-4 text-sm text-muted-foreground"
        >
          Free to start · No credit card
        </p>
      </div>

      {/* Product window on a cream -> gold panel */}
      <div
        style={{ animationDelay: "420ms" }}
        className="animate-rise mx-auto max-w-6xl px-4 pb-24 sm:px-6 md:pb-32"
      >
        <div className="gold-panel relative overflow-hidden rounded-[2rem] px-4 pb-16 pt-8 sm:px-10 sm:pt-12 md:px-16">
          <div className="mx-auto max-w-2xl text-left">
            <div className="overflow-hidden rounded-3xl bg-card p-2 shadow-[0_30px_60px_-30px_rgba(60,40,0,0.45)]">
              <div className="flex items-center gap-1.5 px-3 py-2">
                <span className="size-2.5 rounded-full bg-foreground/15" />
                <span className="size-2.5 rounded-full bg-foreground/15" />
                <span className="size-2.5 rounded-full bg-foreground/15" />
                <span className="ml-3 truncate rounded-full bg-secondary px-3 py-0.5 text-xs text-muted-foreground">
                  chaiform.com/form/feedback
                </span>
              </div>
              <HeroMicroForm className="w-full border-0 shadow-none" />
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-5 flex flex-wrap items-center justify-center gap-2 px-4">
            {CHIPS.map((c) => (
              <span
                key={c}
                className="rounded-full bg-card px-3 py-1 text-xs font-semibold text-foreground shadow-sm"
              >
                {c}
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3 py-1 text-xs font-semibold text-background">
              <span className="size-1.5 rounded-full bg-white" />
              Live
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
