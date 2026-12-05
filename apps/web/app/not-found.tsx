"use client";

import { Feature } from "~/components/common/feature";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconCompass,
  IconArrowLeft,
  IconArrowRight,
  IconHome,
  IconLayoutDashboard,
} from "@tabler/icons-react";
import { Button } from "~/components/ui/button";
import { ReplyFormLogo } from "~/components/brand/replyform-logo";

export default function NotFound() {
  const router = useRouter();

  return (
    <div
      data-palette="golden"
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background p-6 text-center text-foreground"
    >
      <div className="flex max-w-md flex-col items-center gap-6">
        {/* App Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <ReplyFormLogo
            size={36}
            className="transition-transform duration-200 group-hover:scale-105"
          />
          <span className="text-lg font-bold tracking-tight text-foreground">ReplyForm</span>
        </Link>

        {/* 404 */}
        <span className="inline-flex items-center rounded-full bg-brand px-3 py-1 text-xs font-bold text-brand-ink">
          Error 404 · Page not found
        </span>

        {/* Content */}
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-foreground">
            Lost in the flow?
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            The page, form, or route you requested doesn&apos;t exist or may have been moved.
          </p>
        </div>

        {/* Navigation Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto pt-2">
          <Button
            asChild
            className="h-11 w-full gap-2 rounded-full bg-foreground px-6 font-semibold text-background hover:bg-foreground/90 sm:w-auto"
          >
            <Link href="/dashboard">
              <IconLayoutDashboard className="size-4" />
              <span>Go to Dashboard</span>
              <IconArrowRight className="size-4" />
            </Link>
          </Button>

          <Feature name="publicTemplates">
            <Button
              asChild
              variant="outline"
              className="h-11 w-full gap-2 rounded-full border-0 bg-secondary px-6 font-semibold hover:bg-secondary/70 sm:w-auto"
            >
              <Link href="/explore">
                <IconCompass className="size-4" />
                <span>Templates</span>
              </Link>
            </Button>
          </Feature>
        </div>

        {/* Secondary Back Action */}
        <div className="flex items-center gap-4 text-xs text-muted-foreground pt-4 border-t border-border/40 w-full justify-center">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-1 hover:text-foreground transition-colors cursor-pointer"
          >
            <IconArrowLeft className="size-3.5" />
            <span>Go back to previous page</span>
          </button>
          <span>•</span>
          <Link
            href="/"
            className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
          >
            <IconHome className="size-3.5" />
            <span>ReplyForm Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
