"use client";

import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { useUser } from "~/hooks/api/auth";

export function CtaSection() {
  const { user } = useUser();
  const ctaHref = user ? "/dashboard" : "/signup";

  return (
    <section className="border-t border-border px-4 py-24 sm:px-6 md:py-32">
      <div className="relative isolate mx-auto max-w-5xl overflow-hidden rounded-3xl border border-border bg-card px-6 py-16 text-center sm:px-12 md:py-24">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_80%_at_50%_120%,rgba(204,255,0,0.32),transparent_70%)]"
        />
        <h2 className="mx-auto max-w-3xl text-balance text-4xl font-semibold leading-[1.05] sm:text-6xl">
          Your next form is minutes away.
        </h2>
        <p className="mx-auto mt-5 max-w-lg text-lg leading-relaxed text-muted-foreground">
          Sign up, build a form with drag and drop, and share the link. No credit card required.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={ctaHref}
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground shadow-[0_10px_30px_-10px_rgba(204,255,0,0.55)] transition-transform hover:scale-[1.02] active:scale-[0.99]"
          >
            {user ? "Open your dashboard" : "Create your free account"}
            <IconArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/templates"
            className="inline-flex h-12 items-center rounded-full border border-border bg-background/60 px-6 text-sm font-medium transition-colors hover:bg-background"
          >
            Browse templates
          </Link>
        </div>
      </div>
    </section>
  );
}
