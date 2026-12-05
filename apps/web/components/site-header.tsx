"use client";

import { Feature } from "~/components/common/feature";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Separator } from "~/components/ui/separator";
import { SidebarTrigger } from "~/components/ui/sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "~/components/ui/breadcrumb";
import { GlobalCommandPalette, CommandSearchTrigger } from "~/components/global-command-palette";
import { WorkspaceQuotaPill } from "~/components/workspace/workspace-quota-pill";
import { ThemeToggle } from "~/components/theme-toggle";
import { IconLifebuoy } from "@tabler/icons-react";
import { openReportIssue } from "~/components/support/report-issue-dialog";

export function SiteHeader() {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);

  const renderBreadcrumbs = () => {
    if (!pathname || pathname === "/dashboard") {
      return (
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage className="font-semibold text-foreground">Dashboard</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      );
    }

    if (pathname === "/forms") {
      return (
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage className="font-semibold text-foreground">Forms</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      );
    }

    if (pathname?.startsWith("/forms/") && pathname.includes("/submissions")) {
      const parts = pathname.split("/");
      const formId = parts[2];
      return (
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/forms">Forms</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={`/forms/${formId}`}>Builder</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="font-semibold text-foreground">Submissions</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      );
    }

    if (pathname?.startsWith("/forms/")) {
      return (
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/forms">Forms</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="font-semibold text-foreground">Builder</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      );
    }

    if (pathname === "/submissions") {
      return (
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage className="font-semibold text-foreground">Submissions</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      );
    }

    if (pathname === "/explore" || pathname === "/templates") {
      return (
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage className="font-semibold text-foreground">Templates</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      );
    }

    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      return (
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage className="font-semibold text-foreground">Admin</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      );
    }
    if (pathname === "/settings" || pathname.startsWith("/settings/")) {
      return (
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage className="font-semibold text-foreground">Settings</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      );
    }

    return (
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbPage className="font-semibold text-foreground">ReplyForm</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    );
  };

  return (
    <header className="sticky top-0 z-30 flex h-(--header-height) shrink-0 items-center gap-2 border-b border-border bg-background/85 backdrop-blur-lg">
      <div className="flex w-full items-center gap-2 px-4 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
        <div className="flex-1 min-w-0">
          <Breadcrumb className="truncate text-xs sm:text-sm">{renderBreadcrumbs()}</Breadcrumb>
        </div>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Monthly Response Capacity Pill (the dashboard already shows a full quota card) */}
          {pathname !== "/dashboard" && (
            <div className="hidden sm:block">
              <WorkspaceQuotaPill />
            </div>
          )}

          {/* Global Search Palette (⌘K) */}
          <CommandSearchTrigger onClick={() => setSearchOpen(true)} />

          {/* Help: sends a message to the team on Discord */}
          <Feature name="issueReports">
            <button
              type="button"
              onClick={() => openReportIssue("BUG")}
              aria-label="Report an issue or get help"
              title="Report an issue or get help"
              className="hidden size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border/70 bg-card text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground sm:inline-flex"
            >
              <IconLifebuoy className="size-4" />
            </button>
          </Feature>

          {/* Dark / Light Mode Switcher */}
          <ThemeToggle className="size-8" />
        </div>
      </div>

      {/* Global Workspace Command Palette */}
      <GlobalCommandPalette open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
}
