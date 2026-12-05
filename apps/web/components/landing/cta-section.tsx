"use client";

import { Feature } from "~/components/common/feature";

import { ButtonLink, CONTAINER } from "~/components/marketing/primitives";
import { useUser } from "~/hooks/api/auth";
import { cn } from "~/lib/utils";

export function CtaSection() {
  const { user } = useUser();

  return (
    <section className="ink-section border-b border-white/12 py-24 md:py-32">
      <div className={cn(CONTAINER, "text-center")}>
        <h2 className="mx-auto max-w-4xl text-balance text-5xl font-semibold leading-[1] sm:text-7xl">
          Your next form is <span className="text-brand">minutes away.</span>
        </h2>
        <p className="mx-auto mt-6 max-w-md text-lg text-white/65">
          Sign up, drag in your questions and share the link.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Feature name="signups" always={Boolean(user)}>
            <ButtonLink href={user ? "/dashboard" : "/signup"} tone="yellow" arrow>
              {user ? "Open your dashboard" : "Create your free account"}
            </ButtonLink>
          </Feature>
          <Feature name="publicTemplates">
            <ButtonLink href="/templates" tone="outline">
              Browse templates
            </ButtonLink>
          </Feature>
        </div>
      </div>
    </section>
  );
}
