"use client";

import { Feature } from "~/components/common/feature";

import Link from "next/link";
import {
  IconArrowLeft,
  IconExternalLink,
  IconCopy,
  IconChartBar,
  IconWorld,
  IconLink,
  IconPlus,
  IconClock,
  IconUsers,
  IconLock,
  IconAdjustmentsHorizontal,
  IconArchive,
  IconEye,
  IconCode,
  IconShare3,
  IconChevronDown,
  IconPalette,
} from "@tabler/icons-react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { Switch } from "~/components/ui/switch";
import { Label } from "~/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { landingTheme } from "~/config/landing-theme";

export interface BuilderFormData {
  id: string;
  title: string;
  description?: string | null;
  slug?: string | null;
  isPublished: boolean;
  visibility: "PUBLIC" | "UNLISTED";
  isArchived?: boolean;
  closesAt?: Date | string | null;
  isExpired?: boolean;
  responseLimit?: number | null;
  submissionCount: number;
  isLimitReached?: boolean;
  isPasswordProtected?: boolean;
  submitButtonText?: string | null;
  thankYouTitle?: string | null;
  thankYouDescription?: string | null;
  thankYouButtonText?: string | null;
  thankYouButtonUrl?: string | null;
  autoRedirectUrl?: string | null;
  showWelcomeScreen?: boolean;
  welcomeTitle?: string | null;
  welcomeDescription?: string | null;
  welcomeButtonText?: string | null;
  estimatedTime?: string | null;
  themePreset?: string | null;
  customBgColor?: string | null;
  customTextColor?: string | null;
  customAccentColor?: string | null;
}

interface BuilderHeaderProps {
  form: BuilderFormData | null | undefined;
  formId: string;
  publicPath: string;
  isUpdatingVisibility: boolean;
  onCopyLink: () => void;
  onOpenQr: () => void;
  onOpenLimits: () => void;
  onOpenTheme?: () => void;
  onAddField: () => void;
  onOpenPreview: () => void;
  onTogglePublish: (checked: boolean) => void;
  onSelectVisibility: (visibility: "PUBLIC" | "UNLISTED") => void;
}

export function BuilderHeader({
  form,
  formId,
  publicPath,
  isUpdatingVisibility,
  onCopyLink,
  onOpenQr,
  onOpenLimits,
  onOpenTheme,
  onAddField,
  onOpenPreview,
  onTogglePublish,
  onSelectVisibility,
}: BuilderHeaderProps) {
  const hasMeta =
    !!form &&
    (!!form.slug ||
      !!form.closesAt ||
      !!form.responseLimit ||
      !!form.isPasswordProtected ||
      !!form.isArchived);

  return (
    <>
      {/* Top Bar: Back, title + status, primary actions */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            asChild
            className={`shrink-0 ${landingTheme.buttonGhostHover}`}
            title="Back to all forms"
          >
            <Link href="/forms">
              <IconArrowLeft className="size-4" />
              <span className="sr-only">Back to forms</span>
            </Link>
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1
                className="text-xl md:text-2xl font-bold tracking-tight max-w-[260px] sm:max-w-md truncate block"
                title={form?.title || "Form"}
              >
                {form?.title || "Form"}
              </h1>
              {form &&
                (form.isPublished ? (
                  <Badge
                    variant="default"
                    className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 text-xs gap-1 font-medium"
                  >
                    <span className="size-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                    Live
                  </Badge>
                ) : (
                  <Badge
                    variant="secondary"
                    className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30 text-xs gap-1 font-medium"
                  >
                    <span className="size-1.5 rounded-full bg-amber-500 dark:bg-amber-400" />
                    Draft
                  </Badge>
                ))}
            </div>
            <p className="text-xs md:text-sm text-muted-foreground mt-0.5 truncate max-w-xl">
              {form?.description || "Add and arrange the questions people will answer."}
            </p>
          </div>
        </div>

        {/* Action Buttons Toolbar */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <Button
            variant="outline"
            onClick={onOpenPreview}
            title="See how the form looks to respondents"
            className="h-9 gap-1.5 rounded-full px-4 text-sm cursor-pointer"
          >
            <IconEye className="size-4" />
            <span>Preview</span>
          </Button>

          <Button
            variant="outline"
            asChild
            className="h-9 gap-1.5 rounded-full px-4 text-sm cursor-pointer"
            title="See the answers people have submitted"
          >
            <Link href={`/forms/${formId}/submissions`}>
              <IconChartBar className="size-4" />
              <span>Responses</span>
            </Link>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="h-9 gap-1.5 rounded-full px-4 text-sm cursor-pointer"
                title="Share this form"
              >
                <IconShare3 className="size-4" />
                <span>Share</span>
                <IconChevronDown className="size-3.5 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-card border-border/80 shadow-lg">
              <DropdownMenuItem onClick={onCopyLink} className="cursor-pointer gap-2 text-sm">
                <IconCopy className="size-4 text-muted-foreground" />
                <span>Copy form link</span>
              </DropdownMenuItem>
              <Feature name={["embedCode", "qrCode"]}>
                <DropdownMenuItem onClick={onOpenQr} className="cursor-pointer gap-2 text-sm">
                  <IconCode className="size-4 text-muted-foreground" />
                  <span>Embed code &amp; QR</span>
                </DropdownMenuItem>
              </Feature>
              <DropdownMenuItem asChild className="cursor-pointer gap-2 text-sm">
                <Link href={publicPath} target="_blank">
                  <IconExternalLink className="size-4 text-muted-foreground" />
                  <span>Open live form</span>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            onClick={onAddField}
            className={`h-9 gap-1.5 px-5 text-sm ${landingTheme.primaryButton}`}
          >
            <IconPlus className="size-4" />
            <span>Add question</span>
          </Button>
        </div>
      </div>

      {/* Settings bar: publish switch, look & access settings */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 lg:gap-4 rounded-2xl border border-border/60 bg-card p-3.5 px-4">
        <div className="flex flex-col gap-1.5 min-w-0">
          <div className="flex items-center gap-2.5">
            <Switch
              id="form-publish-switch"
              checked={form?.isPublished ?? true}
              disabled={isUpdatingVisibility || !form}
              onCheckedChange={onTogglePublish}
            />
            <Label
              htmlFor="form-publish-switch"
              className="text-sm font-semibold cursor-pointer select-none"
            >
              {form?.isPublished ? "Accepting responses" : "Responses paused"}
            </Label>
            <span className="text-xs text-muted-foreground hidden md:inline">
              {form?.isPublished
                ? "Anyone with the link can fill this form."
                : "Visitors see a “form closed” message."}
            </span>
          </div>

          {hasMeta && form && (
            <div className="flex items-center gap-x-3 gap-y-1 flex-wrap text-xs text-muted-foreground">
              {form.slug && (
                <span className="inline-flex items-center gap-1">
                  <IconLink className="size-3" />
                  /form/{form.slug}
                </span>
              )}
              {form.closesAt && (
                <span
                  className={`inline-flex items-center gap-1 ${
                    form.isExpired ? "text-destructive font-medium" : ""
                  }`}
                >
                  <IconClock className="size-3" />
                  {form.isExpired
                    ? "Expired"
                    : `Closes ${new Date(form.closesAt).toLocaleDateString([], {
                        month: "short",
                        day: "numeric",
                      })}`}
                </span>
              )}
              {form.responseLimit && (
                <span
                  className={`inline-flex items-center gap-1 ${
                    form.isLimitReached ? "text-amber-700 dark:text-amber-400 font-medium" : ""
                  }`}
                >
                  <IconUsers className="size-3" />
                  {form.submissionCount} / {form.responseLimit} responses
                </span>
              )}
              {form.isPasswordProtected && (
                <span className="inline-flex items-center gap-1">
                  <IconLock className="size-3" />
                  Password protected
                </span>
              )}
              {form.isArchived && (
                <span className="inline-flex items-center gap-1">
                  <IconArchive className="size-3" />
                  Archived
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Feature name="formDesign">
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenTheme}
              className="h-8 text-xs gap-1.5 rounded-full cursor-pointer"
              title="Colors, background and button style"
            >
              <IconPalette className="size-3.5" />
              <span>Design</span>
            </Button>
          </Feature>

          <Feature
            name={[
              "submitButtonText",
              "welcomeScreen",
              "thankYouScreen",
              "passwordProtection",
              "customSlug",
              "scheduleExpiry",
              "responseLimit",
              "hideBranding",
            ]}
          >
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenLimits}
              className="h-8 text-xs gap-1.5 rounded-full cursor-pointer"
              title="Custom link, password, response limit and closing date"
            >
              <IconAdjustmentsHorizontal className="size-3.5" />
              <span>Settings</span>
            </Button>
          </Feature>

          <Select
            value={form?.visibility ?? "UNLISTED"}
            disabled={isUpdatingVisibility || !form}
            onValueChange={onSelectVisibility}
          >
            <SelectTrigger
              className="h-8 text-xs w-[140px] gap-1.5 rounded-full"
              title="Who can find this form"
            >
              <SelectValue placeholder="Who can find it" />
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
        </div>
      </div>
    </>
  );
}
