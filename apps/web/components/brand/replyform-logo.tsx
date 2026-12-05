"use client";

import Image from "next/image";
import { cn } from "~/lib/utils";

export interface ReplyformLogoProps {
  /**
   * Width & height in pixels (defaults to 36px)
   */
  size?: number;
  /**
   * Additional wrapper class names
   */
  className?: string;
  /**
   * Prioritize loading for above-the-fold brand marks
   */
  priority?: boolean;
}

/**
 * Universal Replyform Brand Logo Component
 * Automatically serves:
 *   - Dark mode logo (`/logo/replyform-icon-dark.svg`) when html.dark is active
 *   - Light mode logo (`/logo/replyform-icon-light.svg`) when light mode is active
 * Without layout shift or hydration mismatch.
 */
export function ReplyformLogo({ size = 36, className, priority = false }: ReplyformLogoProps) {
  return (
    <div
      className={cn("relative flex items-center justify-center shrink-0", className)}
      style={{ width: size, height: size }}
    >
      {/* Dark mode logo */}
      <Image
        src="/logo/replyform-icon-dark.svg"
        alt="Replyform Logo"
        width={size}
        height={size}
        className="size-full object-contain hidden dark:block"
        priority={priority}
        unoptimized
      />
      {/* Light mode logo */}
      <Image
        src="/logo/replyform-icon-light.svg"
        alt="Replyform Logo"
        width={size}
        height={size}
        className="size-full object-contain block dark:hidden"
        priority={priority}
        unoptimized
      />
    </div>
  );
}
