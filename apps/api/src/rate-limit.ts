import type { NextFunction, Request, Response } from "express";

interface RateLimitOptions {
  /** Length of the counting window in milliseconds. */
  windowMs: number;
  /** Maximum number of requests one client may make inside the window. */
  max: number;
  /** Decides which requests are counted. */
  match: (req: Request) => boolean;
  message?: string;
}

/**
 * Small in-memory sliding-window rate limiter keyed by client IP.
 *
 * Good enough for a single API instance. If the API is ever scaled to several instances,
 * swap the `hits` Map for a shared store such as Redis.
 */
export function createRateLimiter({ windowMs, max, match, message }: RateLimitOptions) {
  const hits = new Map<string, number[]>();

  // Drop stale entries every minute so memory never grows without bound.
  const cleanup = setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [key, times] of hits) {
      const fresh = times.filter((t) => t > cutoff);
      if (fresh.length === 0) hits.delete(key);
      else hits.set(key, fresh);
    }
  }, 60_000);
  cleanup.unref();

  return function rateLimit(req: Request, res: Response, next: NextFunction) {
    if (!match(req)) return next();

    const key = req.ip ?? req.socket.remoteAddress ?? "unknown";
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((t) => t > now - windowMs);

    if (recent.length >= max) {
      const retryAfterSec = Math.max(1, Math.ceil((recent[0]! + windowMs - now) / 1000));
      res.setHeader("Retry-After", String(retryAfterSec));
      return res.status(429).json({
        error: {
          message: message ?? "Too many requests. Please wait a moment and try again.",
          code: "TOO_MANY_REQUESTS",
        },
      });
    }

    recent.push(now);
    hits.set(key, recent);
    return next();
  };
}

/** Public form submissions: 10 per minute per IP, on both the tRPC and REST endpoints. */
export const submitFormRateLimit = createRateLimiter({
  windowMs: 60_000,
  max: 10,
  match: (req) =>
    req.method === "POST" &&
    /submitForm/i.test(req.path) &&
    /^\/(trpc|api)\b/.test(req.baseUrl + req.path),
  message: "You are submitting too fast. Please wait a minute and try again.",
});

/** Issue reports and crash reports go to Discord, so keep them to 5 per minute per IP. */
export const supportRateLimit = createRateLimiter({
  windowMs: 60_000,
  max: 5,
  match: (req) => req.method === "POST" && /(reportIssue|reportClientError)/i.test(req.path),
  message: "Too many reports. Please wait a minute and try again.",
});
