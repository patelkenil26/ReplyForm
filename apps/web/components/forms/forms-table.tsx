"use client";

import { Feature } from "~/components/common/feature";

import Link from "next/link";
import {
  IconPencil,
  IconChartBar,
  IconCopy,
  IconWorld,
  IconLink,
  IconArchive,
  IconClipboardText,
  IconPlus,
} from "@tabler/icons-react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { Switch } from "~/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { Skeleton } from "~/components/ui/skeleton";
import { landingTheme } from "~/config/landing-theme";
import { formatRelativeTime } from "~/lib/date-utils";
import { FormMetaBadges } from "./form-meta-badges";
import { FormActionsDropdown } from "./form-actions-dropdown";
import { FormMobileCard, type FormListItem } from "./form-mobile-card";

export type { FormListItem };

interface FormsTableProps {
  forms: FormListItem[] | undefined;
  isLoading: boolean;
  updatingId: string | null;
  onTogglePublish: (formId: string, currentPublished: boolean) => void;
  onVisibilityChange: (formId: string, visibility: "PUBLIC" | "UNLISTED") => void;
  onCopyLink: (slugOrId: string) => void;
  onOpenQr: (form: { title: string; url: string; slug?: string | null }) => void;
  onClone: (formId: string) => void;
  onToggleArchive: (formId: string, isCurrentlyArchived: boolean) => void;
  emptyMessage?: string;
  /** When provided, the empty state shows a "Create your first form" call to action. */
  onCreate?: () => void;
}

export function FormsTable({
  forms,
  isLoading,
  updatingId,
  onTogglePublish,
  onVisibilityChange,
  onCopyLink,
  onOpenQr,
  onClone,
  onToggleArchive,
  emptyMessage = "You have no forms yet.",
  onCreate,
}: FormsTableProps) {
  const emptyState = (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-foreground text-background dark:bg-brand dark:text-brand-ink">
        <IconClipboardText className="size-6" />
      </div>
      <div>
        <p className="text-sm font-semibold text-foreground">{emptyMessage}</p>
        {onCreate && (
          <p className="mt-1 text-xs text-muted-foreground">
            Start from scratch or pick a template. It takes under a minute.
          </p>
        )}
      </div>
      {onCreate && (
        <div className="flex flex-wrap justify-center gap-2">
          <Feature name="formCreation">
            <Button
              onClick={onCreate}
              className={`h-9 gap-1.5 px-4 text-sm ${landingTheme.primaryButton}`}
            >
              <IconPlus className="size-4" />
              Create your first form
            </Button>
          </Feature>
          <Feature name="publicTemplates">
            <Button asChild variant="outline" className="h-9 rounded-full px-4 text-sm">
              <Link href="/explore">Browse templates</Link>
            </Button>
          </Feature>
        </div>
      )}
    </div>
  );

  const headCls = "font-semibold text-xs text-muted-foreground py-3 px-4";

  return (
    <>
      {/* Mobile Card List View (md:hidden) */}
      <div className="xl:hidden grid grid-cols-1 gap-3 md:grid-cols-2">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="p-4 rounded-2xl border border-border/60 bg-card space-y-3">
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
              <Skeleton className="h-4 w-full" />
              <div className="flex items-center gap-2">
                <Skeleton className="h-7 w-24 rounded-md" />
                <Skeleton className="h-7 w-20 rounded-md" />
              </div>
            </div>
          ))
        ) : !forms || forms.length === 0 ? (
          <div className="rounded-2xl border border-border/60 bg-card md:col-span-2">
            {emptyState}
          </div>
        ) : (
          forms.map((form) => (
            <FormMobileCard
              key={form.id}
              form={form}
              isUpdating={updatingId === form.id}
              onTogglePublish={onTogglePublish}
              onVisibilityChange={onVisibilityChange}
              onCopyLink={onCopyLink}
              onOpenQr={onOpenQr}
              onClone={onClone}
              onToggleArchive={onToggleArchive}
            />
          ))
        )}
      </div>

      {/* Desktop Table View (hidden md:block) */}
      <div className="hidden xl:block rounded-2xl border border-border/60 bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-b border-border/60 bg-secondary/40">
              <TableHead className={headCls}>Form</TableHead>
              <TableHead className={`w-44 ${headCls}`}>Status</TableHead>
              <TableHead className={`w-36 ${headCls}`}>Who can find it</TableHead>
              <TableHead className={`w-32 ${headCls}`}>Created</TableHead>
              <TableHead className={`w-56 text-right ${headCls}`}>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <div className="space-y-2 py-1">
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-7 w-24 rounded-md" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Skeleton className="h-8 w-16 rounded-full" />
                      <Skeleton className="size-8 rounded-md" />
                      <Skeleton className="size-8 rounded-md" />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : !forms || forms.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={5}>{emptyState}</TableCell>
              </TableRow>
            ) : (
              forms.map((form) => {
                const target = form.slug || form.id;

                return (
                  <TableRow key={form.id} className={landingTheme.tableRowHover}>
                    <TableCell className="font-medium py-3.5 px-4 max-w-[360px]">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link
                          href={`/forms/${form.id}`}
                          className="hover:underline block text-foreground font-semibold truncate max-w-[300px]"
                          title={form.title}
                        >
                          {form.title}
                        </Link>
                        {form.isArchived && (
                          <Badge
                            variant="outline"
                            className="text-[10px] py-0 px-1.5 gap-1 shrink-0 border-border/70 text-muted-foreground"
                          >
                            <IconArchive className="size-2.5" />
                            Archived
                          </Badge>
                        )}
                      </div>
                      {form.description && (
                        <p
                          className="text-xs text-muted-foreground truncate max-w-[320px] mt-0.5"
                          title={form.description}
                        >
                          {form.description}
                        </p>
                      )}

                      <div className="mt-1.5 empty:hidden">
                        <FormMetaBadges
                          slug={form.slug}
                          closesAt={form.closesAt}
                          responseLimit={form.responseLimit}
                          isPasswordProtected={form.isPasswordProtected}
                        />
                      </div>
                    </TableCell>

                    {/* Status Toggle & Badge */}
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={form.isPublished}
                          disabled={updatingId === form.id || form.isArchived}
                          onCheckedChange={() => onTogglePublish(form.id, form.isPublished)}
                          title={
                            form.isArchived
                              ? "Archived forms cannot be published"
                              : form.isPublished
                                ? "Click to unpublish"
                                : "Click to publish"
                          }
                        />
                        {form.isArchived ? (
                          <Badge
                            variant="secondary"
                            className="bg-muted text-muted-foreground text-xs font-normal"
                          >
                            Archived
                          </Badge>
                        ) : form.isPublished ? (
                          <Badge
                            variant="default"
                            className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20 border-emerald-500/30 text-xs font-medium"
                          >
                            Live
                          </Badge>
                        ) : (
                          <Badge
                            variant="secondary"
                            className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30 text-xs font-medium"
                          >
                            Draft
                          </Badge>
                        )}
                      </div>
                    </TableCell>

                    {/* Visibility Dropdown */}
                    <TableCell>
                      <Select
                        value={form.visibility}
                        disabled={updatingId === form.id || form.isArchived}
                        onValueChange={(val: "PUBLIC" | "UNLISTED") =>
                          onVisibilityChange(form.id, val)
                        }
                      >
                        <SelectTrigger
                          className={`h-7 text-xs w-[110px] gap-1 border-border/70 ${landingTheme.inputFocus}`}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="UNLISTED" className="text-xs">
                            <span className="flex items-center gap-1.5">
                              <IconLink className="size-3 text-muted-foreground" />
                              Link only
                            </span>
                          </SelectItem>
                          <SelectItem value="PUBLIC" className="text-xs">
                            <span className="flex items-center gap-1.5">
                              <IconWorld className="size-3 text-foreground" />
                              Public
                            </span>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>

                    <TableCell
                      className="text-muted-foreground text-xs"
                      suppressHydrationWarning
                      title={form.createdAt ? new Date(form.createdAt).toLocaleString() : undefined}
                    >
                      {formatRelativeTime(form.createdAt)}
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        {/* Primary action: labelled so it is obvious what to click */}
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                          className="h-8 gap-1.5 rounded-full px-3 text-xs font-semibold cursor-pointer"
                        >
                          <Link href={`/forms/${form.id}`}>
                            <IconPencil className="size-3.5" />
                            Edit
                          </Link>
                        </Button>

                        <Button
                          variant="ghost"
                          size="icon"
                          asChild
                          title="View responses"
                          className={`${landingTheme.buttonGhostHover} cursor-pointer`}
                        >
                          <Link href={`/forms/${form.id}/submissions`}>
                            <IconChartBar className="size-4" />
                            <span className="sr-only">Responses for {form.title}</span>
                          </Link>
                        </Button>

                        <Button
                          variant="ghost"
                          size="icon"
                          title="Copy public link"
                          onClick={() => onCopyLink(target)}
                          className={`${landingTheme.buttonGhostHover} cursor-pointer`}
                        >
                          <IconCopy className="size-4" />
                          <span className="sr-only">Copy link</span>
                        </Button>

                        <FormActionsDropdown
                          formId={form.id}
                          formTitle={form.title}
                          target={target}
                          slug={form.slug}
                          isArchived={form.isArchived}
                          onClone={onClone}
                          onOpenQr={onOpenQr}
                          onToggleArchive={onToggleArchive}
                          triggerClassName={landingTheme.buttonGhostHover}
                          iconClassName="size-4"
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
