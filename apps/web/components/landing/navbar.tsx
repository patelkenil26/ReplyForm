"use client";

import { Feature } from "~/components/common/feature";

import { useFeatures } from "~/hooks/api/features";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconMenu2 } from "@tabler/icons-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "~/components/ui/sheet";
import { ReplyFormLogo } from "~/components/brand/replyform-logo";
import { ButtonLink } from "~/components/marketing/primitives";
import { useUser } from "~/hooks/api/auth";
import { cn } from "~/lib/utils";

const LINKS = [
  { href: "/features", label: "Features" },
  { href: "/templates", label: "Templates" },
  { href: "/integrations", label: "Integrations" },
  { href: "/pricing", label: "Pricing" },
];

export function LandingNavbar() {
  const { user, isLoading } = useUser();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const signedIn = Boolean(user) && !isLoading;
  const isOn = useFeatures();
  const links = LINKS.filter((l) => l.href !== "/templates" || isOn("publicTemplates"));

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-lg">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <ReplyFormLogo size={32} priority />
          <span className="text-lg font-semibold tracking-tight">ReplyForm</span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative py-1 transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:bg-brand after:transition-transform",
                  active
                    ? "text-foreground after:scale-x-100"
                    : "text-foreground/65 after:scale-x-0 hover:text-foreground hover:after:scale-x-100",
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {!signedIn && (
            <Link href="/login" className="hidden px-3 text-sm font-semibold sm:block">
              Sign in
            </Link>
          )}
          <Feature name="signups" always={signedIn}>
            <ButtonLink
              href={signedIn ? "/dashboard" : "/signup"}
              tone="yellow"
              className="hidden h-10 px-5 sm:inline-flex"
            >
              {signedIn ? "Dashboard" : "Start free"}
            </ButtonLink>
          </Feature>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              aria-label="Open menu"
              className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-border md:hidden"
            >
              <IconMenu2 className="size-5" />
            </SheetTrigger>
            <SheetContent data-palette="golden" side="right" className="w-[300px] p-6">
              <SheetHeader className="p-0 text-left">
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col" onClick={() => setOpen(false)}>
                {links.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="border-b border-border py-4 text-xl font-semibold"
                  >
                    {l.label}
                  </Link>
                ))}
                <Feature name="signups" always={signedIn}>
                  <ButtonLink
                    href={signedIn ? "/dashboard" : "/signup"}
                    tone="yellow"
                    className="mt-8"
                  >
                    {signedIn ? "Open dashboard" : "Start free"}
                  </ButtonLink>
                </Feature>
                {!signedIn && (
                  <ButtonLink href="/login" tone="outline" className="mt-3">
                    Sign in
                  </ButtonLink>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
