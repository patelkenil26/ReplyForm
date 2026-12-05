import { createHash } from "node:crypto";
import { env } from "../env";

/**
 * Discord alerts through a channel webhook (free, no bot needed).
 *
 * Create one in Discord: Server Settings > Integrations > Webhooks > New Webhook > Copy URL,
 * then put it in apps/api/.env as DISCORD_WEBHOOK_URL=...
 *
 * Alerts are best effort: this module NEVER throws and never slows a request down.
 */

export type DiscordLevel = "info" | "warning" | "error" | "support";

export interface DiscordField {
  name: string;
  value: string;
  inline?: boolean;
}

export interface DiscordAlert {
  title: string;
  description?: string;
  level?: DiscordLevel;
  fields?: DiscordField[];
  /** Identical alerts with the same key are sent once per minute (stops floods). */
  dedupeKey?: string;
}

const COLORS: Record<DiscordLevel, number> = {
  info: 0x3b82f6,
  warning: 0xf59e0b,
  error: 0xef4444,
  support: 0xf5c542,
};

const WEBHOOK_PATTERN =
  /^https:\/\/(?:canary\.|ptb\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+/;
const DEDUPE_WINDOW_MS = 60_000;
const MAX_ALERTS_PER_MINUTE = 20;

const recentKeys = new Map<string, number>();
let sentTimes: number[] = [];

export function isDiscordConfigured(): boolean {
  return Boolean(env.DISCORD_WEBHOOK_URL && WEBHOOK_PATTERN.test(env.DISCORD_WEBHOOK_URL));
}

/** Cuts text to Discord's limits and neutralises @everyone / @here / user and role pings. */
function clean(text: string | undefined, max: number): string {
  if (!text) return "";
  const safe = text.replace(/@(everyone|here)/gi, "@​$1").replace(/<@[&!]?\d+>/g, "[mention]");
  return safe.length > max ? `${safe.slice(0, max - 1)}…` : safe;
}

/** Removes things that should never reach a chat app: SQL parameters and tokens. */
export function redactSensitive(text: string): string {
  return text
    .replace(/params:[\s\S]*/i, "params: [hidden]")
    .replace(/(bearer\s+)[\w.-]+/gi, "$1[hidden]")
    .replace(
      /((?:password|token|secret|authorization)["']?\s*[:=]\s*["']?)[^\s"',}]+/gi,
      "$1[hidden]",
    );
}

export async function sendDiscordAlert(alert: DiscordAlert): Promise<void> {
  try {
    if (!isDiscordConfigured()) return;

    const now = Date.now();

    // Flood protection 1: the same alert repeating
    const key = alert.dedupeKey
      ? createHash("sha1").update(alert.dedupeKey).digest("hex")
      : undefined;
    if (key) {
      const last = recentKeys.get(key);
      if (last && now - last < DEDUPE_WINDOW_MS) return;
      recentKeys.set(key, now);
      if (recentKeys.size > 500) {
        for (const [k, t] of recentKeys) if (now - t > DEDUPE_WINDOW_MS) recentKeys.delete(k);
      }
    }

    // Flood protection 2: overall cap per minute
    sentTimes = sentTimes.filter((t) => now - t < 60_000);
    if (sentTimes.length >= MAX_ALERTS_PER_MINUTE) return;
    sentTimes.push(now);

    const level = alert.level ?? "info";
    const body = {
      username: "Replyform Alerts",
      allowed_mentions: { parse: [] as string[] },
      embeds: [
        {
          title: clean(alert.title, 250),
          description: clean(alert.description, 3800) || undefined,
          color: COLORS[level],
          fields: (alert.fields ?? [])
            .filter((f) => f.value && f.value.trim() !== "")
            .slice(0, 10)
            .map((f) => ({
              name: clean(f.name, 250),
              value: clean(f.value, 1000),
              inline: f.inline ?? false,
            })),
          footer: { text: `Replyform - ${process.env.NODE_ENV ?? "development"}` },
          timestamp: new Date().toISOString(),
        },
      ],
    };

    await fetch(env.DISCORD_WEBHOOK_URL!, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // Alerts must never break the app.
  }
}

/** Convenience wrapper for unexpected server errors. */
export function notifyServerError(params: { where: string; error: unknown }): void {
  const err = params.error instanceof Error ? params.error : new Error(String(params.error));
  const message = redactSensitive(err.message).slice(0, 500);
  const stack = redactSensitive(err.stack ?? "")
    .split("\n")
    .slice(0, 6)
    .join("\n");

  void sendDiscordAlert({
    title: "Server error",
    level: "error",
    description: stack ? `\`\`\`\n${stack.slice(0, 1500)}\n\`\`\`` : undefined,
    fields: [
      { name: "Where", value: params.where, inline: true },
      { name: "Message", value: message },
    ],
    dedupeKey: `${params.where}:${message}`,
  });
}
