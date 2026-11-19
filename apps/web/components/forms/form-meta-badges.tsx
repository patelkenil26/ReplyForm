"use client";

import { IconClock, IconUsers, IconLock } from "@tabler/icons-react";

interface FormMetaBadgesProps {
  slug?: string | null;
  closesAt?: Date | string | null;
  responseLimit?: number | null;
  isPasswordProtected?: boolean;
}

export function FormMetaBadges({
  slug,
  closesAt,
  responseLimit,
  isPasswordProtected,
}: FormMetaBadgesProps) {
  if (!slug && !closesAt && !responseLimit && !isPasswordProtected) {
    return null;
  }

  const isExpired = closesAt ? new Date() > new Date(closesAt) : false;

  return (
    <div className="flex items-center gap-x-2.5 gap-y-1 flex-wrap text-xs">
      {slug && (
        <span className="text-[11px] px-2 py-0.5 rounded-full bg-secondary text-foreground/80">
          /form/{slug}
        </span>
      )}

      {closesAt && (
        <span
          className={`inline-flex items-center gap-1 text-[11px] ${
            isExpired ? "text-destructive font-medium" : "text-muted-foreground"
          }`}
          suppressHydrationWarning
        >
          <IconClock className="size-3" />
          {isExpired ? "Expired" : `Closes ${new Date(closesAt).toLocaleDateString()}`}
        </span>
      )}

      {responseLimit && (
        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
          <IconUsers className="size-3" />
          Limit: {responseLimit}
        </span>
      )}

      {isPasswordProtected && (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground/80">
          <IconLock className="size-3" />
          Password
        </span>
      )}
    </div>
  );
}
