"use client";

import { Feature } from "~/components/common/feature";

import { useEffect, useRef } from "react";
import {
  IconSearch,
  IconX,
  IconDownload,
  IconCalendar,
  IconRotate2,
  IconTable,
  IconLayoutList,
  IconFileSpreadsheet,
  IconFileCode,
  IconChevronDown,
} from "@tabler/icons-react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Badge } from "~/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";

export type DatePreset = "ALL" | "TODAY" | "7D" | "30D" | "CUSTOM";

export interface SubmissionsToolbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  datePreset: DatePreset;
  onSelectPreset: (preset: DatePreset) => void;
  startDate: string;
  endDate: string;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  totalCount: number;
  filteredCount: number;
  onResetFilters: () => void;
  onExportCsv: () => void;
  onExportJson?: () => void;
  viewMode?: "table" | "cards";
  onViewModeChange?: (mode: "table" | "cards") => void;
}

export function SubmissionsToolbar({
  searchQuery,
  onSearchChange,
  datePreset,
  onSelectPreset,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  totalCount,
  filteredCount,
  onResetFilters,
  onExportCsv,
  onExportJson,
  viewMode = "table",
  onViewModeChange,
}: SubmissionsToolbarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const isFiltered =
    searchQuery.trim() !== "" || datePreset !== "ALL" || startDate !== "" || endDate !== "";

  // Keyboard shortcut: Pressing "/" focuses search input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-3.5 sm:p-4">
      {/* Top Row: Search Input + Results Badge + View Toggle + Export Menu */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            ref={inputRef}
            placeholder="Search answers..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 pr-14 h-9 text-sm rounded-full bg-background border-border/60 focus-visible:ring-brand/40"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-0.5 rounded cursor-pointer"
              title="Clear search"
            >
              <IconX className="size-3.5" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-flex absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">
              /
            </kbd>
          )}
        </div>

        {/* Right Controls: Matching Count, View Mode Switch, Export Menu */}
        <div className="flex items-center justify-between sm:justify-start gap-2 flex-wrap">
          {/* Results Badge */}
          <div className="flex items-center gap-1.5 text-xs">
            {isFiltered ? (
              <Badge
                variant="outline"
                className="text-[11px] gap-1 bg-secondary text-foreground border-transparent font-semibold rounded-full tabular-nums"
              >
                Showing {filteredCount} of {totalCount}
              </Badge>
            ) : (
              <span className="text-xs text-muted-foreground hidden md:inline tabular-nums">
                {totalCount} responses
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {/* Reset Filters Button */}
            {isFiltered && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onResetFilters}
                className="h-8 px-2 text-xs gap-1 text-muted-foreground hover:text-foreground cursor-pointer"
                title="Reset all search and date filters"
              >
                <IconRotate2 className="size-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </Button>
            )}

            {/* View Mode Toggle (Table vs Cards Feed) */}
            {onViewModeChange && (
              <div className="inline-flex items-center rounded-full bg-secondary p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => onViewModeChange("table")}
                  className={`size-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                    viewMode === "table"
                      ? "bg-card text-foreground shadow-xs font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  title="Spreadsheet Table View"
                >
                  <IconTable className="size-3.5" />
                  <span className="sr-only">Table View</span>
                </button>
                <button
                  type="button"
                  onClick={() => onViewModeChange("cards")}
                  className={`size-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                    viewMode === "cards"
                      ? "bg-card text-foreground shadow-xs font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  title="Respondent Cards Stream View"
                >
                  <IconLayoutList className="size-3.5" />
                  <span className="sr-only">Cards View</span>
                </button>
              </div>
            )}

            {/* Export Dropdown (CSV / JSON) */}
            <Feature name={["csvExport", "jsonExport"]}>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={filteredCount === 0}
                    className={`h-8 px-3 text-xs gap-1.5 rounded-full cursor-pointer`}
                    title="Export filtered submissions to file"
                  >
                    <IconDownload className="size-3.5" />
                    <span className="hidden sm:inline">Export</span>
                    <IconChevronDown className="size-3 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-52 p-1.5 rounded-xl border border-border/70 bg-card"
                >
                  <Feature name="csvExport">
                    <DropdownMenuItem
                      onClick={onExportCsv}
                      className="text-xs flex items-center gap-2 cursor-pointer py-2 rounded-lg"
                    >
                      <IconFileSpreadsheet className="size-4 text-emerald-700 dark:text-emerald-400" />
                      <div className="flex flex-col">
                        <span className="font-semibold text-foreground">Export as CSV</span>
                        <span className="text-[10px] text-muted-foreground">
                          Excel, Google Sheets, Airtable
                        </span>
                      </div>
                    </DropdownMenuItem>
                  </Feature>
                  {onExportJson && (
                    <Feature name="jsonExport">
                      <DropdownMenuItem
                        onClick={onExportJson}
                        className="text-xs flex items-center gap-2 cursor-pointer py-2 rounded-lg"
                      >
                        <IconFileCode className="size-4 text-foreground" />
                        <div className="flex flex-col">
                          <span className="font-semibold text-foreground">Export as JSON</span>
                          <span className="text-[10px] text-muted-foreground">
                            Formatted structured payload
                          </span>
                        </div>
                      </DropdownMenuItem>
                    </Feature>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </Feature>
          </div>
        </div>
      </div>

      {/* Bottom Row: Date Range Quick Filters & Custom Pickers */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2.5 pt-2.5 border-t border-border/50 text-xs">
        {/* Quick Date Segmented Tabs */}
        <div className="flex items-center gap-1 flex-wrap">
          <span className="text-muted-foreground mr-1 flex items-center gap-1 text-[11px]">
            <IconCalendar className="size-3.5" />
            <span>Date:</span>
          </span>

          <div className="max-w-full overflow-x-auto rounded-full">
            <div className="inline-flex items-center rounded-full bg-secondary p-0.5 text-xs">
              {(
                [
                  { id: "ALL", label: "All time" },
                  { id: "TODAY", label: "Today" },
                  { id: "7D", label: "7 days" },
                  { id: "30D", label: "30 days" },
                  { id: "CUSTOM", label: "Custom" },
                ] as { id: DatePreset; label: string }[]
              ).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset.id)}
                  className={`whitespace-nowrap px-3 py-1.5 sm:py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                    datePreset === preset.id
                      ? "bg-card text-foreground shadow-xs font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Custom Start & End Date Inputs (Shown when CUSTOM is selected) */}
        {datePreset === "CUSTOM" && (
          <div className="flex items-center gap-2 flex-wrap w-full md:w-auto bg-muted/30 p-1.5 rounded-xl border border-border/60 animate-in fade-in duration-200">
            <div className="flex items-center gap-1.5 flex-1 min-w-[120px]">
              <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                From:
              </span>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => onStartDateChange(e.target.value)}
                className="h-7 text-xs w-full px-2 bg-background border-border/60"
              />
            </div>
            <div className="flex items-center gap-1.5 flex-1 min-w-[120px]">
              <span className="text-[10px] text-muted-foreground uppercase font-semibold">To:</span>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => onEndDateChange(e.target.value)}
                className="h-7 text-xs w-full px-2 bg-background border-border/60"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
