"use client";

import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { useUser } from "~/hooks/api/auth";

export function CtaSection() {
  const { user } = useUser();
  const ctaHref = user ? "/dashboard" : "/signup";

  return (
    <section className="px-4 py-20 sm:px-6 md:py-28">
      <div className="gold-panel relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] px-6 py-16 text-center sm:px-12 md:py-24">
        <h2 className="mx-auto max-w-3xl text-balance text-4xl font-semibold leading-[1.05] text-foreground sm:text-6xl">
          Your next form is minutes away.
        </h2>
        <p className="mx-auto mt-5 max-w-lg text-lg leading-relaxed text-foreground/75">
          Sign up, build a form with drag and drop, and share the link. No credit card required.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={ctaHref}
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-7 text-sm font-semibold text-background transition-transform hover:scale-[1.02] active:scale-[0.99]"
          >
            {user ? "Open your dashboard" : "Create your free account"}
            <IconArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/templates"
            className="inline-flex h-12 items-center rounded-full bg-white/80 px-6 text-sm font-medium text-foreground transition-colors hover:bg-white"
          >
            Browse templates
          </Link>
        </div>
      </div>
    </section>
  );
}
