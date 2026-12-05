"use client";

import { IconRotateClockwise, IconDeviceFloppy } from "@tabler/icons-react";
import { Button } from "~/components/ui/button";
import { landingTheme } from "~/config/landing-theme";

interface BuilderControlBarProps {
  totalQuestions: number;
  hasDrafts: boolean;
  isRestoredFromDraft?: boolean;
  isEditMode?: boolean;
  editingFieldId?: string | null;
  isSyncing: boolean;
  onEditFields?: () => void;
  onDiscardDraft?: () => void;
  onSaveChanges: () => void;
}

export function BuilderControlBar({
  totalQuestions,
  hasDrafts,
  isRestoredFromDraft = false,
  isEditMode = false,
  editingFieldId,
  isSyncing,
  onDiscardDraft,
  onSaveChanges,
}: BuilderControlBarProps) {
  const isSaveActive = isEditMode || hasDrafts || Boolean(editingFieldId) || isRestoredFromDraft;

  const status = isRestoredFromDraft
    ? { dot: "bg-amber-500", text: "Unsaved draft restored from this session" }
    : hasDrafts
      ? { dot: "bg-amber-500 animate-pulse", text: "You have unsaved changes" }
      : editingFieldId
        ? { dot: "bg-foreground dark:bg-brand", text: "Editing a question" }
        : { dot: "bg-emerald-500", text: "All changes saved" };

  return (
    <div className="sticky top-[calc(var(--header-height,0px)+0.5rem)] z-20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-2xl border border-border/60 bg-card/95 backdrop-blur-md">
      {/* Left: question count & save status */}
      <div className="flex items-center gap-x-3 gap-y-1 flex-wrap">
        <h2 className="text-sm font-bold tracking-tight text-foreground">
          Questions{" "}
          <span className="ml-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold tabular-nums text-foreground/80">
            {totalQuestions}
          </span>
        </h2>
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className={`size-1.5 rounded-full ${status.dot}`} />
          {status.text}
        </span>
      </div>

      {/* Right: Discard (if any) & Save */}
      <div className="flex items-center gap-2">
        {(hasDrafts || isRestoredFromDraft) && onDiscardDraft && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onDiscardDraft}
            className="h-8 gap-1.5 rounded-full text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
            title="Throw away unsaved changes and go back to the last saved version"
          >
            <IconRotateClockwise className="size-3.5" />
            <span>Discard</span>
          </Button>
        )}

        <Button
          type="button"
          size="sm"
          disabled={!isSaveActive || isSyncing}
          onClick={onSaveChanges}
          className={`h-8 gap-1.5 px-4 text-xs font-semibold cursor-pointer ${
            isSaveActive
              ? landingTheme.primaryButton
              : "opacity-50 cursor-not-allowed rounded-full border border-border/40 bg-secondary text-muted-foreground"
          }`}
          title={isSaveActive ? "Save all questions" : "Everything is already saved"}
        >
          <IconDeviceFloppy className="size-3.5" />
          <span>{isSyncing ? "Saving..." : isSaveActive ? "Save changes" : "Saved"}</span>
        </Button>
      </div>
    </div>
  );
}
