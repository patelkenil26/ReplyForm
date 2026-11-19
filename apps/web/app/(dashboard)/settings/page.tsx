"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  IconUser,
  IconPalette,
  IconKeyboard,
  IconSparkles,
  IconCheck,
  IconShieldCheck,
  IconSun,
  IconMoon,
  IconDeviceDesktop,
  IconBolt,
  IconArrowUpRight,
  IconCopy,
  IconLock,
  IconWebhook,
  type Icon,
} from "@tabler/icons-react";
import { toast } from "sonner";

import { Button } from "~/components/ui/button";
import { Progress } from "~/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar";
import { useUser } from "~/hooks/api/auth";
import { useListForms } from "~/hooks/api/form";
import { useUserWorkspaceStats } from "~/hooks/api/form-submission";
import { landingTheme } from "~/config/landing-theme";

const MONTHLY_LIMIT = 250;

type SettingsSection = "profile" | "plan" | "appearance" | "developer" | "shortcuts";

const SECTIONS: { id: SettingsSection; label: string; hint: string; icon: Icon }[] = [
  { id: "profile", label: "Account", hint: "Your name and email", icon: IconUser },
  { id: "plan", label: "Plan & usage", hint: "Responses this month", icon: IconBolt },
  { id: "appearance", label: "Appearance", hint: "Light or dark", icon: IconPalette },
  { id: "developer", label: "API & webhooks", hint: "Connect other tools", icon: IconWebhook },
  { id: "shortcuts", label: "Shortcuts", hint: "Work faster", icon: IconKeyboard },
];

/** A white card with a title, short description and content. */
function SettingsCard({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border/60 bg-card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-foreground">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/** One "label ... value" line inside a card. */
function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-foreground">{children}</span>
    </div>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded-md border border-border/70 bg-secondary px-2 py-0.5 text-xs font-semibold text-foreground">
      {children}
    </kbd>
  );
}

export default function SettingsPage() {
  const { user } = useUser();
  const { forms } = useListForms();
  const { stats } = useUserWorkspaceStats();
  const { theme, setTheme } = useTheme();
  const [activeSection, setActiveSection] = useState<SettingsSection>("profile");
  const [copiedId, setCopiedId] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const totalSubmissions = stats?.totalSubmissions ?? 0;
  const usagePercent = Math.min(100, Math.round((totalSubmissions / MONTHLY_LIMIT) * 100));
  const remaining = Math.max(0, MONTHLY_LIMIT - totalSubmissions);
  const totalForms = forms?.length ?? 0;
  const liveForms = useMemo(
    () => forms?.filter((f) => f.isPublished && !f.isArchived).length ?? 0,
    [forms],
  );

  const initials = user?.fullName
    ? user.fullName
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "CF";

  const workspaceId = user?.id ? `ws_${user.id.slice(0, 10)}` : "ws_chai_primary";

  const handleCopyWorkspaceId = () => {
    navigator.clipboard.writeText(workspaceId);
    setCopiedId(true);
    toast.success("Workspace ID copied to clipboard!");
    setTimeout(() => setCopiedId(false), 2000);
  };

  const themeOptions = [
    {
      value: "light",
      label: "Light",
      desc: "Bright and clean",
      icon: IconSun,
      preview: "bg-[#f2f2f1] border-[#dcdcdb]",
      bar: "bg-white",
    },
    {
      value: "dark",
      label: "Dark",
      desc: "Easy on the eyes at night",
      icon: IconMoon,
      preview: "bg-[#0b0b0c] border-white/10",
      bar: "bg-white/10",
    },
    {
      value: "system",
      label: "Match my device",
      desc: "Switches automatically",
      icon: IconDeviceDesktop,
      preview: "bg-gradient-to-r from-[#f2f2f1] from-50% to-[#0b0b0c] to-50% border-border",
      bar: "bg-white/60",
    },
  ] as const;

  return (
    <div className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-foreground">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your account, plan and how ChaiForm looks.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-[240px_1fr] items-start">
        {/* Left navigation */}
        <nav
          aria-label="Settings sections"
          className="flex gap-1.5 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:pb-0 md:sticky md:top-4"
        >
          {SECTIONS.map((s) => {
            const active = activeSection === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveSection(s.id)}
                aria-current={active ? "page" : undefined}
                className={`flex shrink-0 cursor-pointer items-center gap-2.5 rounded-full px-3.5 py-2.5 text-left transition-colors md:w-full ${
                  active
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-foreground/75 hover:bg-card"
                }`}
              >
                <s.icon className="size-4 shrink-0" />
                <span className="flex min-w-0 flex-col leading-tight">
                  <span className="text-sm font-semibold">{s.label}</span>
                  <span
                    className={`hidden text-[11px] md:block ${
                      active ? "text-sidebar-primary-foreground/70" : "text-muted-foreground"
                    }`}
                  >
                    {s.hint}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        {/* Right: active section */}
        <div className="min-w-0 space-y-5 animate-in fade-in-50 duration-200" key={activeSection}>
          {/* Account */}
          {activeSection === "profile" && (
            <>
              <SettingsCard title="Account" description="The details you signed up with.">
                <div className="flex items-center gap-4 border-b border-border/50 pb-5">
                  <Avatar
                    className={`size-16 rounded-2xl border ${landingTheme.avatarBorder} shadow-sm`}
                  >
                    <AvatarImage src={user?.profileImageUrl || ""} alt={user?.fullName || "User"} />
                    <AvatarFallback
                      className={`rounded-2xl text-lg font-bold ${landingTheme.avatarFallback}`}
                    >
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-base font-bold text-foreground">
                      {user?.fullName || "ChaiForm Creator"}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">
                      {user?.email || "creator@chaiform.com"}
                    </p>
                    <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      <IconShieldCheck className="size-3.5" />
                      Email verified
                    </span>
                  </div>
                </div>

                <div className="divide-y divide-border/50">
                  <InfoRow label="Role">Workspace owner</InfoRow>
                  <InfoRow label="Forms">
                    {totalForms} total, {liveForms} live
                  </InfoRow>
                  <InfoRow label="Workspace ID">
                    <span className="inline-flex items-center gap-2">
                      <span className="tabular-nums">{workspaceId}</span>
                      <button
                        type="button"
                        onClick={handleCopyWorkspaceId}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {copiedId ? (
                          <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                            <IconCheck className="size-3" /> Copied
                          </span>
                        ) : (
                          <span className="flex items-center gap-1">
                            <IconCopy className="size-3" /> Copy
                          </span>
                        )}
                      </button>
                    </span>
                  </InfoRow>
                </div>
              </SettingsCard>

              <div className="flex items-start gap-3 rounded-2xl border border-border/60 bg-card p-4 sm:p-5">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground">
                  <IconLock className="size-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Your account is protected</h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                    You stay signed in with a secure, encrypted cookie. Responses to your forms are
                    stored separately for each workspace.
                  </p>
                </div>
              </div>
            </>
          )}

          {/* Plan & usage */}
          {activeSection === "plan" && (
            <>
              <SettingsCard
                title="Usage this month"
                description="Responses collected across all your forms."
                action={
                  <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-foreground">
                    Free beta plan
                  </span>
                }
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <p className="text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
                    {totalSubmissions}
                    <span className="text-base font-semibold text-muted-foreground">
                      {" "}
                      / {MONTHLY_LIMIT} responses
                    </span>
                  </p>
                  <span className="text-sm font-semibold text-foreground tabular-nums">
                    {usagePercent}% used
                  </span>
                </div>
                <Progress value={usagePercent} className="mt-3 h-2.5 bg-secondary" />
                <p className="mt-2 text-sm text-muted-foreground">
                  {remaining} responses left. Your count resets on the 1st of every month.
                </p>
              </SettingsCard>

              <section className="rounded-2xl bg-foreground p-5 text-background dark:bg-card dark:text-foreground dark:border dark:border-border/60 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-brand text-brand-ink">
                      <IconSparkles className="size-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold">ChaiForm Pro</h2>
                      <p className="text-sm opacity-70">For creators with lots of responses</p>
                    </div>
                  </div>
                  <p className="text-lg font-bold tabular-nums">
                    ₹1,499<span className="text-sm font-medium opacity-70"> / month</span>
                  </p>
                </div>

                <ul className="mt-5 grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2">
                  {[
                    "5,000 responses every month (20x more)",
                    "Unlimited published forms",
                    "Your own domain, no ChaiForm branding",
                    "Instant webhooks and team members",
                  ].map((perk) => (
                    <li key={perk} className="flex items-start gap-2">
                      <IconCheck className="mt-0.5 size-4 shrink-0 text-brand" />
                      <span className="opacity-90">{perk}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  asChild
                  className={`mt-5 h-10 w-full justify-between px-5 text-sm sm:w-auto sm:min-w-64 ${landingTheme.primaryButton}`}
                >
                  <Link href="/pricing">
                    <span>See plans and pricing</span>
                    <IconArrowUpRight className="size-4" />
                  </Link>
                </Button>
              </section>
            </>
          )}

          {/* Appearance */}
          {activeSection === "appearance" && (
            <SettingsCard
              title="Appearance"
              description="Choose how ChaiForm looks on this device. It applies everywhere right away."
            >
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3" role="radiogroup">
                {themeOptions.map((opt) => {
                  const selected = mounted && theme === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setTheme(opt.value)}
                      className={`cursor-pointer rounded-2xl border p-3 text-left transition-all ${
                        selected
                          ? "border-foreground ring-2 ring-brand/40"
                          : "border-border/60 hover:border-foreground/30"
                      }`}
                    >
                      {/* Mini preview of the look */}
                      <div
                        className={`mb-3 flex h-20 gap-1.5 rounded-xl border p-2 ${opt.preview}`}
                      >
                        <div className={`w-1/4 rounded-md ${opt.bar}`} />
                        <div className="flex flex-1 flex-col gap-1.5">
                          <div className={`h-2.5 w-2/3 rounded-full ${opt.bar}`} />
                          <div className={`flex-1 rounded-md ${opt.bar}`} />
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                            <opt.icon className="size-4" />
                            {opt.label}
                          </span>
                          <span className="text-xs text-muted-foreground">{opt.desc}</span>
                        </div>
                        {selected && (
                          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-foreground text-background dark:bg-brand dark:text-brand-ink">
                            <IconCheck className="size-3 stroke-[3]" />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </SettingsCard>
          )}

          {/* API & webhooks */}
          {activeSection === "developer" && (
            <SettingsCard
              title="API & webhooks"
              description="Send new responses to Slack, Discord, Zapier or your own server."
              action={
                <span className="rounded-full bg-brand px-3 py-1 text-xs font-semibold text-brand-ink">
                  Pro
                </span>
              }
            >
              <div className="rounded-xl bg-secondary/60 p-4">
                <p className="text-sm font-semibold text-foreground">REST API access</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Read your forms and responses from your own code, and automate exports.
                </p>
                <Button asChild variant="outline" className="mt-3 h-9 rounded-full px-4 text-sm">
                  <Link href="/pricing">Unlock with Pro</Link>
                </Button>
              </div>
            </SettingsCard>
          )}

          {/* Shortcuts */}
          {activeSection === "shortcuts" && (
            <SettingsCard
              title="Keyboard shortcuts"
              description="Handy keys that save you a few clicks."
            >
              <div className="divide-y divide-border/50">
                {[
                  {
                    name: "Search everything",
                    desc: "Find forms, templates and actions",
                    keys: ["Ctrl", "K"],
                  },
                  {
                    name: "Jump to search",
                    desc: "On tables, focus the search box",
                    keys: ["/"],
                  },
                  {
                    name: "Browse responses",
                    desc: "Previous / next in the response panel",
                    keys: ["↑", "↓"],
                  },
                  {
                    name: "Close",
                    desc: "Close dialogs, panels and search",
                    keys: ["Esc"],
                  },
                ].map((row) => (
                  <div key={row.name} className="flex items-center justify-between gap-4 py-3.5">
                    <div>
                      <p className="text-sm font-semibold text-foreground">{row.name}</p>
                      <p className="text-xs text-muted-foreground">{row.desc}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {row.keys.map((k) => (
                        <Kbd key={k}>{k}</Kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-muted-foreground">On Mac, use ⌘ instead of Ctrl.</p>
            </SettingsCard>
          )}
        </div>
      </div>
    </div>
  );
}
