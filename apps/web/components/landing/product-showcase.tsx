"use client";

import { useState } from "react";
import { IconSparkles, IconChartBar, IconBolt } from "@tabler/icons-react";
import type { ShowcaseTab } from "./showcase/showcase-data";
import { ShowcaseRunner } from "./showcase/showcase-runner";
import { ShowcaseBuilder } from "./showcase/showcase-builder";
import { ShowcaseResponses } from "./showcase/showcase-responses";

/**
 * Living Product Studio Orchestrator
 * Modularized for production grade scalability, isolated state performance,
 * and high developer readability.
 */
export function ProductShowcaseSection() {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>("runner");

  return (
    <section
      id="interactive-canvas"
      className="py-20 md:py-28 relative overflow-hidden text-foreground"
    >
      {/* Target anchor fallback for old #live-demo */}
      <div id="live-demo" className="absolute -top-24" />

      {/* Atmospheric Ambient Light Beam */}
      <div className="pointer-events-none absolute inset-0 -z-10 flex flex-col items-center overflow-hidden"></div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            <span className="text-foreground">Build, fill in and review </span>
            <span className="text-foreground">right in your browser.</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
            Compose questions, fill in the form as a respondent, and see how answers are stored — no
            sign-up needed for this demo.
          </p>
        </div>

        {/* Unified Living OS Window Frame */}
        <div className="gold-panel rounded-[2rem] p-3 sm:p-8 md:p-12">
          <div className="rounded-3xl bg-card shadow-[0_30px_60px_-30px_rgba(60,40,0,0.45)] overflow-hidden relative">
            {/* Top Chamfered Light Sheen */}

            {/* Top Window Bar */}
            <div className="flex flex-wrap items-center justify-between px-4 sm:px-6 py-3.5 border-b border-border/60 bg-muted/40 gap-3 backdrop-blur-md">
              {/* macOS Window Controls + Fake URL */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="size-3 rounded-full bg-rose-500/80 inline-block" />
                  <span className="size-3 rounded-full bg-amber-500/80 inline-block" />
                  <span className="size-3 rounded-full bg-emerald-500/80 inline-block" />
                </div>
                <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-card border border-border/70 text-[11px] font-mono text-muted-foreground">
                  <span className="text-emerald-500 font-semibold">https://</span>
                  <span>chaiform.com/flow/conversational-demo</span>
                </div>
              </div>

              {/* View Switcher Tabs */}
              <div className="flex items-center p-1 rounded-xl bg-card border border-border/70 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab("runner")}
                  className={`px-3 sm:px-4 py-1.5 rounded-lg transition-all cursor-pointer font-bold text-xs flex items-center gap-1.5 ${
                    activeTab === "runner"
                      ? "bg-lime-600 dark:bg-brand text-white dark:text-brand-ink shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <IconBolt className="size-3.5" />
                  <span>Live Runner</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("builder")}
                  className={`px-3 sm:px-4 py-1.5 rounded-lg transition-all cursor-pointer font-bold text-xs flex items-center gap-1.5 ${
                    activeTab === "builder"
                      ? "bg-lime-600 dark:bg-brand text-white dark:text-brand-ink shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <IconSparkles className="size-3.5" />
                  <span>Form Builder</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("analytics")}
                  className={`px-3 sm:px-4 py-1.5 rounded-lg transition-all cursor-pointer font-bold text-xs flex items-center gap-1.5 ${
                    activeTab === "analytics"
                      ? "bg-lime-600 dark:bg-brand text-white dark:text-brand-ink shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <IconChartBar className="size-3.5" />
                  <span>Live Responses</span>
                </button>
              </div>
            </div>

            {/* Sub-Components View Routing */}
            {activeTab === "runner" && <ShowcaseRunner />}
            {activeTab === "builder" && <ShowcaseBuilder />}
            {activeTab === "analytics" && <ShowcaseResponses />}
          </div>
        </div>
      </div>
    </section>
  );
}
