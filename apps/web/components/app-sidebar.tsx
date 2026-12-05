"use client";

import { Feature } from "~/components/common/feature";

import { useFeatures, useIsAdmin } from "~/hooks/api/features";

import * as React from "react";
import Link from "next/link";
import { ReplyFormLogo } from "~/components/brand/replyform-logo";
import {
  IconDashboard,
  IconSettings,
  IconClipboardText,
  IconInbox,
  IconCompass,
  IconLifebuoy,
  IconPlus,
  IconShieldLock,
} from "@tabler/icons-react";

import { NavMain, type NavMainItem } from "~/components/nav-main";
import { NavUser } from "~/components/nav-user";
import { SettingsModal } from "~/components/settings/settings-modal";
import { openReportIssue } from "~/components/support/report-issue-dialog";
import { useUser } from "~/hooks/api/auth";
import { useListForms } from "~/hooks/api/form";
import { useUserWorkspaceStats } from "~/hooks/api/form-submission";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "~/components/ui/sidebar";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user } = useUser();
  const { forms } = useListForms();
  const { stats } = useUserWorkspaceStats();
  const { isMobile, setOpenMobile } = useSidebar();
  const [settingsOpen, setSettingsOpen] = React.useState(false);

  const isOn = useFeatures();
  const { isAdmin } = useIsAdmin(Boolean(user));
  const showTemplates = isOn("publicTemplates");

  const navMain: NavMainItem[] = React.useMemo(
    () => [
      {
        title: "Dashboard",
        url: "/dashboard",
        icon: IconDashboard,
      },
      {
        title: "Forms",
        url: "/forms",
        icon: IconClipboardText,
        badge: forms ? forms.length : null,
      },
      {
        title: "Submissions",
        url: "/submissions",
        icon: IconInbox,
        badge: stats ? stats.totalSubmissions : null,
      },
      ...(showTemplates
        ? [
            {
              title: "Templates",
              url: "/explore",
              icon: IconCompass,
              badge: "40+",
            },
          ]
        : []),
      {
        title: "Settings",
        url: "/settings",
        icon: IconSettings,
      },
      ...(isAdmin ? [{ title: "Admin", url: "/admin", icon: IconShieldLock }] : []),
    ],
    [forms, stats, showTemplates, isAdmin],
  );

  const currentUser = {
    name: user?.fullName || "User",
    email: user?.email || "user@example.com",
    avatar: user?.profileImageUrl || "",
  };

  return (
    <>
      <Sidebar collapsible="offcanvas" {...props}>
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                size="lg"
                className="data-[slot=sidebar-menu-button]:p-1.5!"
              >
                <Link
                  href="/dashboard"
                  onClick={() => {
                    if (isMobile) setOpenMobile(false);
                  }}
                  className="flex items-center gap-2.5"
                >
                  <ReplyFormLogo size={28} />
                  <div className="flex flex-col gap-0.5 leading-none">
                    <span className="text-base font-semibold tracking-tight">ReplyForm</span>
                    <span className="text-xs text-muted-foreground">Studio</span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <Feature name="formCreation">
            <div className="px-2 pt-3">
              <Link
                href="/forms?new=1"
                onClick={() => {
                  if (isMobile) setOpenMobile(false);
                }}
                className="flex h-11 items-center justify-center gap-2 rounded-full bg-brand text-sm font-semibold text-brand-ink transition hover:brightness-95"
              >
                <IconPlus className="size-4" />
                New form
              </Link>
            </div>
          </Feature>
          <NavMain items={navMain} />
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            {isOn("issueReports") && (
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="Report an issue"
                  onClick={() => {
                    if (isMobile) setOpenMobile(false);
                    openReportIssue("BUG");
                  }}
                  className="cursor-pointer rounded-full px-3 text-foreground/75"
                >
                  <IconLifebuoy className="size-4 shrink-0 text-muted-foreground" />
                  <span className="text-sm font-medium">Help &amp; report an issue</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )}
          </SidebarMenu>
          <NavUser user={currentUser} onOpenSettings={() => setSettingsOpen(true)} />
        </SidebarFooter>
      </Sidebar>

      {/* Global Workspace Settings Modal */}
      <SettingsModal open={settingsOpen} onOpenChange={setSettingsOpen} />
    </>
  );
}
