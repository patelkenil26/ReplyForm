"use client";

import { useState } from "react";
import {
  IconFileSpreadsheet,
  IconBrandSlack,
  IconWebhook,
  IconMail,
  IconBrandNextjs,
  IconWorld,
  IconCode,
} from "@tabler/icons-react";
import { CodeEditorWindow } from "~/components/common/code-editor-window";
import { EMBED_TABS_CONFIG } from "./integrations/snippets-data";

const ECOSYSTEM_TOOLS = [
  { name: "Google Sheets", desc: "1-Click CSV sync", icon: IconFileSpreadsheet },
  { name: "Slack", desc: "Instant lead pings", icon: IconBrandSlack },
  { name: "Webhooks", desc: "Realtime JSON stream", icon: IconWebhook },
  { name: "Email Alerts", desc: "Instant submissions dispatch", icon: IconMail },
  { name: "Next.js & React", desc: "Native clean embed", icon: IconBrandNextjs },
  { name: "Webflow & Framer", desc: "Zero iframe resizing bugs", icon: IconWorld },
] as const;

export function IntegrationsSection() {
  const [embedTab, setEmbedTab] = useState<string>("nextjs");

  return (
    <section
      id="integrations"
      className="py-20 md:py-28 relative bg-background text-foreground border-t border-border/40 overflow-hidden"
    >
      {/* Ambient Atmospheric Light Beam */}
      <div className="pointer-events-none absolute inset-0 -z-10 flex flex-col items-center overflow-hidden"></div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            <span className="text-foreground">Embed anywhere. </span>
            <span className="text-foreground">Export to everything.</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
            Drop your conversational form into Next.js, Webflow, or Framer with a 1-line snippet.
            Verified responses stream automatically into your spreadsheet or backend.
          </p>
        </div>

        {/* Modular Code Editor Studio Component */}
        <CodeEditorWindow
          title="Embed Snippet Generator"
          titleIcon={IconCode}
          tabs={EMBED_TABS_CONFIG}
          activeTabId={embedTab}
          onTabChange={setEmbedTab}
          className="mb-16"
        />

        {/* Ecosystem Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {ECOSYSTEM_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <div
                key={tool.name}
                className="rounded-xl border border-border/80 bg-card p-4 text-center flex flex-col items-center justify-center hover:border-lime-600/40 dark:hover:border-[#CCFF00]/40 transition-colors group shadow-xs"
              >
                <div className="size-9 rounded-lg bg-muted border border-border/70 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                  <Icon className="size-5 text-muted-foreground group-hover:text-lime-800 dark:group-hover:text-[#CCFF00] transition-colors" />
                </div>
                <div className="font-semibold text-xs text-foreground">{tool.name}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">{tool.desc}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
