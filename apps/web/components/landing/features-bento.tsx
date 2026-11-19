"use client";

import { useState } from "react";
import {
  IconCheck,
  IconForms,
  IconKeyboard,
  IconLock,
  IconQrcode,
  IconTerminal2,
} from "@tabler/icons-react";
import { cn } from "~/lib/utils";
import {
  CardSheet,
  Chip,
  IconTile,
  SectionHeading,
  WhiteCard,
} from "~/components/marketing/primitives";

const QR_COLORS = [
  { label: "Gold", hex: "#d99a00" },
  { label: "Cyber Sky", hex: "#0284c7" },
  { label: "Emerald Mint", hex: "#059669" },
  { label: "Classic Dark", hex: "#111111" },
];

const FIELD_TYPES = [
  "Rating Stars",
  "Single Choice",
  "Multi-Select",
  "Short Text",
  "Long Text",
  "Phone (E.164)",
  "Date Picker",
  "Email Verification",
  "File Upload",
  "Password Gate",
  "Switch Toggle",
  "Website URL",
  "Number / Currency",
  "Dropdown",
];

function WidgetHead({
  icon,
  title,
  subtitle,
}: {
  icon: typeof IconQrcode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <IconTile icon={icon} />
      <div>
        <h3 className="text-lg font-semibold leading-tight">{title}</h3>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
}

export function FeaturesBentoSection() {
  const [qrColor, setQrColor] = useState<string>(QR_COLORS[0]!.hex);

  return (
    <section id="features" className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Built for engagement"
          title="Engineered for high engagement & zero drop-off."
          lead="Everything you need to craft conversational surveys, print high-res QR codes, and stream webhook payloads to your stack."
        />

        <CardSheet className="mt-12">
          <div className="grid gap-3 md:grid-cols-3">
            {/* QR studio */}
            <WhiteCard className="flex flex-col md:col-span-2">
              <WidgetHead
                icon={IconQrcode}
                title="Interactive QR code studio"
                subtitle="Print-ready 1024px vector SVG & PNG"
              />
              <p className="mt-5 max-w-lg leading-relaxed text-foreground/70">
                Print ready-to-scan QR codes directly on conference badges, restaurant tables, or
                presentation slides. Custom brand recoloring built right in.
              </p>

              <div className="mt-6 grid items-center gap-5 rounded-2xl bg-secondary p-4 sm:grid-cols-[auto_1fr] sm:p-5">
                <div className="gold-panel mx-auto flex size-44 items-center justify-center rounded-2xl p-5">
                  <div className="size-full rounded-xl bg-white p-2 shadow-sm">
                    <svg viewBox="0 0 100 100" className="size-full" style={{ color: qrColor }}>
                      <rect width="100" height="100" fill="#ffffff" />
                      <rect x="10" y="10" width="24" height="24" rx="3" fill="currentColor" />
                      <rect x="14" y="14" width="16" height="16" rx="2" fill="#ffffff" />
                      <rect x="18" y="18" width="8" height="8" rx="1" fill="currentColor" />
                      <rect x="66" y="10" width="24" height="24" rx="3" fill="currentColor" />
                      <rect x="70" y="14" width="16" height="16" rx="2" fill="#ffffff" />
                      <rect x="74" y="18" width="8" height="8" rx="1" fill="currentColor" />
                      <rect x="10" y="66" width="24" height="24" rx="3" fill="currentColor" />
                      <rect x="14" y="70" width="16" height="16" rx="2" fill="#ffffff" />
                      <rect x="18" y="74" width="8" height="8" rx="1" fill="currentColor" />
                      {[
                        [42, 12],
                        [52, 12],
                        [42, 24],
                        [52, 24],
                        [12, 42],
                        [24, 42],
                        [36, 42],
                        [48, 42],
                        [60, 42],
                        [72, 42],
                        [84, 42],
                        [42, 66],
                        [54, 66],
                        [66, 66],
                        [78, 66],
                        [42, 78],
                        [66, 78],
                        [78, 78],
                      ].map(([x, y]) => (
                        <rect
                          key={`${x}-${y}`}
                          x={x}
                          y={y}
                          width="6"
                          height="6"
                          fill="currentColor"
                        />
                      ))}
                      <circle cx="50" cy="50" r="7" fill="currentColor" />
                    </svg>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-sm font-semibold">Pick a brand colour</p>
                  <div className="grid grid-cols-2 gap-2">
                    {QR_COLORS.map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setQrColor(opt.hex)}
                        aria-pressed={qrColor === opt.hex}
                        className={cn(
                          "flex cursor-pointer items-center gap-2 rounded-full px-3 py-2 text-left text-sm font-medium transition-colors",
                          qrColor === opt.hex
                            ? "bg-foreground text-background"
                            : "bg-card text-foreground/80 hover:bg-card/70",
                        )}
                      >
                        <span
                          className="size-3.5 shrink-0 rounded-full ring-1 ring-black/15"
                          style={{ backgroundColor: opt.hex }}
                        />
                        <span className="truncate">{opt.label}</span>
                      </button>
                    ))}
                  </div>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <IconCheck className="size-3.5 text-emerald-600" />
                    High error correction (level H), scannable on low-contrast paper
                  </p>
                </div>
              </div>
            </WhiteCard>

            {/* Webhooks */}
            <WhiteCard className="flex flex-col">
              <WidgetHead
                icon={IconTerminal2}
                title="Real-time webhooks"
                subtitle="HTTP JSON dispatch"
              />
              <div className="mt-6 rounded-2xl bg-foreground p-4 font-mono text-xs text-background">
                <div className="flex items-center justify-between border-b border-white/10 pb-2 text-[11px] text-background/60">
                  <span>Event dispatch</span>
                  <span className="font-semibold text-brand">● Live</span>
                </div>
                <div className="mt-3 leading-relaxed">
                  <span className="font-semibold text-brand">POST</span> /api/webhooks/response
                  <div className="mt-1 text-[11px] text-background/55">{`{ "event": "submission.created" }`}</div>
                </div>
                <div className="mt-3 flex items-center gap-1.5 text-[11px] text-emerald-400">
                  <IconCheck className="size-3" />
                  <span>200 OK · Payload delivered</span>
                </div>
              </div>
              <p className="mt-auto pt-6 text-sm text-foreground/70">
                Sync with Slack, Zapier, Make, and custom backends.
              </p>
            </WhiteCard>

            {/* Field types */}
            <WhiteCard className="flex flex-col">
              <WidgetHead
                icon={IconForms}
                title="14 field types"
                subtitle="Every question pattern supported"
              />
              <div className="mt-6 flex flex-wrap gap-1.5">
                {FIELD_TYPES.map((f) => (
                  <Chip key={f}>{f}</Chip>
                ))}
              </div>
              <p className="mt-auto pt-6 text-sm text-foreground/70">
                Drag-and-drop ordering with live validation rules.
              </p>
            </WhiteCard>

            {/* Keyboard */}
            <WhiteCard className="flex flex-col">
              <WidgetHead
                icon={IconKeyboard}
                title="Full keyboard flow"
                subtitle="Speedrun form completion"
              />
              <div className="mt-6 flex items-center justify-around gap-2 rounded-2xl bg-secondary p-4">
                {[
                  { k: "1-9", l: "Select" },
                  { k: "Tab ⇥", l: "Next" },
                  { k: "Enter ↵", l: "Submit", hot: true },
                ].map((key) => (
                  <div
                    key={key.k}
                    className={cn(
                      "min-w-[56px] rounded-xl px-3 py-2 text-center",
                      key.hot ? "bg-brand text-brand-ink" : "bg-card text-foreground",
                    )}
                  >
                    <div className="text-sm font-semibold">{key.k}</div>
                    <div className="text-[11px] opacity-70">{key.l}</div>
                  </div>
                ))}
              </div>
              <p className="mt-auto pt-6 text-sm text-foreground/70">
                Zero mouse movement required. Respondents fly through questions.
              </p>
            </WhiteCard>

            {/* Access control */}
            <WhiteCard className="flex flex-col">
              <WidgetHead
                icon={IconLock}
                title="Access control & caps"
                subtitle="Auto-close on limits"
              />
              <div className="mt-6 space-y-2.5 rounded-2xl bg-secondary p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground/70">Capacity limit</span>
                  <span className="font-semibold">148 / 150 spots</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-card">
                  <div className="h-full w-[98%] rounded-full bg-brand" />
                </div>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="size-1.5 rounded-full bg-amber-500" />
                  Auto-locks the form when the quota is fulfilled
                </p>
              </div>
              <p className="mt-auto pt-6 text-sm text-foreground/70">
                Includes password gating for confidential executive or internal surveys.
              </p>
            </WhiteCard>
          </div>
        </CardSheet>
      </div>
    </section>
  );
}
