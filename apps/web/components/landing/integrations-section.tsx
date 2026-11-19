"use client";

import { useState } from "react";
import {
  IconBrandNextjs,
  IconBrandSlack,
  IconCode,
  IconFileSpreadsheet,
  IconMail,
  IconWebhook,
  IconWorld,
} from "@tabler/icons-react";
import { CodeEditorWindow } from "~/components/common/code-editor-window";
import { CardSheet, IconTile, SectionHeading, WhiteCard } from "~/components/marketing/primitives";
import { EMBED_TABS_CONFIG } from "./integrations/snippets-data";

const ECOSYSTEM_TOOLS = [
  { name: "Google Sheets", desc: "1-click CSV sync", icon: IconFileSpreadsheet },
  { name: "Slack", desc: "Instant lead pings", icon: IconBrandSlack },
  { name: "Webhooks", desc: "Realtime JSON stream", icon: IconWebhook },
  { name: "Email alerts", desc: "Instant submissions dispatch", icon: IconMail },
  { name: "Next.js & React", desc: "Native clean embed", icon: IconBrandNextjs },
  { name: "Webflow & Framer", desc: "Zero iframe resizing bugs", icon: IconWorld },
] as const;

export function IntegrationsSection() {
  const [embedTab, setEmbedTab] = useState<string>("nextjs");

  return (
    <section id="integrations" className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Embed & export"
          title="Embed anywhere. Export to everything."
          lead="Drop your conversational form into Next.js, Webflow, or Framer with a 1-line snippet. Verified responses stream automatically into your spreadsheet or backend."
        />

        <div className="gold-panel mt-12 rounded-[2rem] p-3 sm:p-8 md:p-12">
          <CodeEditorWindow
            title="Embed snippet generator"
            titleIcon={IconCode}
            tabs={EMBED_TABS_CONFIG}
            activeTabId={embedTab}
            onTabChange={setEmbedTab}
          />
        </div>

        <CardSheet className="mt-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {ECOSYSTEM_TOOLS.map((tool) => (
              <WhiteCard
                key={tool.name}
                className="flex flex-col items-center p-5 text-center sm:p-5"
              >
                <IconTile icon={tool.icon} />
                <div className="mt-3 text-sm font-semibold">{tool.name}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{tool.desc}</div>
              </WhiteCard>
            ))}
          </div>
        </CardSheet>
      </div>
    </section>
  );
}
