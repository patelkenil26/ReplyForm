import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Returns the URL only if it is a plain http(s) URL, otherwise null.
 * Blocks javascript:, data: and other dangerous schemes coming from user-configured links.
 */
export function safeHttpUrl(value?: string | null): string | null {
  const v = value?.trim();
  if (!v) return null;
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

/**
 * Only same-origin relative paths are allowed as post-login redirects.
 * Rejects absolute URLs and protocol-relative ones such as "//evil.com" or "/\evil.com".
 */
export function safeRedirectPath(path?: string | null, fallback = "/dashboard"): string {
  if (!path || !path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) {
    return fallback;
  }
  return path;
}
