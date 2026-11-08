"use client";

import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { useUser } from "~/hooks/api/auth";
import { HeroMicroForm } from "./hero/hero-micro-form";

export function HeroSection() {
  const { user } = useUser();
  const ctaHref = user ? "/dashboard" : "/signup";

  return (
    <section className="relative isolate overflow-hidden">
      {/* Spotlight + fine grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_55%_at_50%_-5%,rgba(204,255,0,0.28),transparent_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(128,128,128,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(128,128,128,0.12)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_75%_60%_at_50%_0%,black,transparent_75%)]"
      />

      <div className="mx-auto max-w-5xl px-4 pb-24 pt-20 text-center sm:px-6 md:pb-32 md:pt-28">
        <h1 className="animate-rise text-balance bg-gradient-to-b from-foreground via-foreground to-foreground/55 bg-clip-text text-5xl font-semibold leading-[1.02] tracking-tight text-transparent sm:text-6xl lg:text-7xl">
          Build forms people enjoy filling in.
        </h1>
        <p
          style={{ animationDelay: "120ms" }}
          className="animate-rise mx-auto mt-6 max-w-2xl text-balance text-lg leading-relaxed text-muted-foreground sm:text-xl"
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
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_10px_30px_-10px_rgba(204,255,0,0.55)] transition-transform hover:scale-[1.02] active:scale-[0.99]"
          >
            {user ? "Open your dashboard" : "Create a free form"}
            <IconArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <a
            href="#how-it-works"
            className="inline-flex h-12 items-center rounded-full border border-border bg-card/60 px-6 text-sm font-medium text-foreground backdrop-blur transition-colors hover:bg-card"
          >
            See how it works
          </a>
        </div>
        <p
          style={{ animationDelay: "300ms" }}
          className="animate-rise mt-4 text-sm text-muted-foreground"
        >
          Free to start · 14 question types · No credit card
        </p>

        {/* Product window */}
        <div
          style={{ animationDelay: "420ms" }}
          className="animate-rise relative mx-auto mt-16 max-w-2xl text-left"
        >
          <div
            aria-hidden
            className="absolute -inset-x-10 -bottom-10 -top-6 -z-10 rounded-[2rem] bg-[radial-gradient(ellipse_at_50%_100%,rgba(204,255,0,0.25),transparent_65%)]"
          />
          <div className="beam shadow-2xl shadow-black/30">
            <div className="bg-card p-2">
              <div className="flex items-center gap-1.5 px-3 py-2">
                <span className="size-2.5 rounded-full bg-muted-foreground/30" />
                <span className="size-2.5 rounded-full bg-muted-foreground/30" />
                <span className="size-2.5 rounded-full bg-muted-foreground/30" />
                <span className="ml-3 truncate rounded-md bg-muted px-3 py-0.5 text-xs text-muted-foreground">
                  chaiform.com/form/feedback
                </span>
              </div>
              <HeroMicroForm className="w-full border-0 shadow-none" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
