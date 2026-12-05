"use client";

import { Feature } from "~/components/common/feature";

import { IconCheck } from "@tabler/icons-react";
import { ButtonLink, CONTAINER, Marker } from "~/components/marketing/primitives";
import { useUser } from "~/hooks/api/auth";
import { cn } from "~/lib/utils";
import { HeroDemo } from "./hero/hero-demo";

const PROMISES = ["Free to start", "No credit card", "No login for respondents"];

export function HeroSection() {
  const { user } = useUser();

  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden className="dot-grid absolute inset-0 -z-10" />
      <div
        className={cn(
          CONTAINER,
          "grid items-center gap-14 py-16 md:py-24 lg:grid-cols-[1.15fr_1fr]",
        )}
      >
        <div>
          <h1 className="animate-rise text-balance text-5xl font-semibold leading-[0.98] sm:text-7xl">
            Forms people actually <Marker>finish.</Marker>
          </h1>
          <p className="animate-rise mt-7 max-w-lg text-lg leading-relaxed text-foreground/70 sm:text-xl">
            Build in minutes by dragging questions into place. Share a link, a QR code or an embed,
            and watch the answers arrive.
          </p>
          <div className="animate-rise mt-9 flex flex-wrap gap-3">
            <Feature name="signups" always={Boolean(user)}>
              <ButtonLink href={user ? "/dashboard" : "/signup"} tone="yellow" arrow>
                {user ? "Open your dashboard" : "Create a free form"}
              </ButtonLink>
            </Feature>
            <Feature name="publicTemplates">
              <ButtonLink href="/templates" tone="outline">
                Browse templates
              </ButtonLink>
            </Feature>
          </div>
          <ul className="animate-rise mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-foreground/65">
            {PROMISES.map((p) => (
              <li key={p} className="flex items-center gap-1.5">
                <IconCheck className="size-4 text-foreground" />
                {p}
              </li>
            ))}
          </ul>
        </div>

        <div className="animate-rise relative mx-auto w-full max-w-md">
          <div aria-hidden className="absolute inset-0 -z-10 rotate-6 rounded-[2rem] bg-brand" />
          <HeroDemo />
        </div>
      </div>
    </section>
  );
}
