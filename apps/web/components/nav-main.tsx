"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { type Icon } from "@tabler/icons-react";

import { cn } from "~/lib/utils";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "~/components/ui/sidebar";

export interface NavMainItem {
  title: string;
  url: string;
  icon?: Icon;
  badge?: number | string | null;
  onClick?: () => void;
}

export function NavMain({ items }: { items: NavMainItem[] }) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  const isItemActive = (url: string) => {
    if (!pathname || url === "#") return false;
    if (url === "/dashboard") {
      return pathname === "/dashboard";
    }
    if (url === "/submissions" || url === "/dashboard/submissions") {
      return (
        pathname === "/submissions" ||
        pathname.startsWith("/submissions/") ||
        pathname === "/submission" ||
        pathname === "/dashboard/submissions" ||
        pathname.includes("/submissions")
      );
    }
    if (url === "/forms" || url === "/dashboard/forms") {
      return (
        (pathname === "/forms" ||
          pathname.startsWith("/forms/") ||
          pathname === "/form" ||
          pathname === "/dashboard/forms" ||
          pathname.startsWith("/dashboard/forms/")) &&
        !pathname.includes("/submissions")
      );
    }
    if (url === "/explore") {
      return (
        pathname === "/explore" || pathname === "/templates" || pathname.startsWith("/explore/")
      );
    }
    return pathname === url || pathname.startsWith(url + "/");
  };

  const handleItemClick = (item: NavMainItem) => {
    if (item.onClick) {
      item.onClick();
    }
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarMenu className="gap-1">
          {items.map((item) => {
            const active = isItemActive(item.url);

            const content = (
              <>
                {item.icon && (
                  <item.icon
                    className={cn(
                      "size-4 shrink-0 transition-colors",
                      active
                        ? "text-sidebar-primary-foreground stroke-[2.2]"
                        : "text-muted-foreground group-hover:text-foreground",
                    )}
                  />
                )}
                <span
                  className={cn(
                    "truncate text-sm transition-colors",
                    active
                      ? "text-sidebar-primary-foreground font-semibold"
                      : "text-foreground/75 font-medium group-hover:text-foreground",
                  )}
                >
                  {item.title}
                </span>

                {item.badge !== undefined && item.badge !== null && (
                  <span
                    className={cn(
                      "ml-auto text-[11px] font-semibold px-2 py-0.5 rounded-full transition-colors tabular-nums",
                      active
                        ? "bg-sidebar-primary-foreground/20 text-sidebar-primary-foreground"
                        : "bg-card text-foreground/70 group-hover:text-foreground",
                    )}
                  >
                    {item.badge}
                  </span>
                )}

                {active && !item.badge && (
                  <span className="ml-auto size-1.5 rounded-full bg-sidebar-primary-foreground/60 shrink-0" />
                )}
              </>
            );

            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  isActive={active}
                  tooltip={item.title}
                  className={cn(
                    "relative transition-colors duration-150 rounded-xl px-3 py-3 h-auto cursor-pointer group",
                    active
                      ? "data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground font-semibold"
                      : "text-foreground/75 hover:bg-card hover:text-foreground",
                  )}
                >
                  {item.onClick ? (
                    <button
                      type="button"
                      onClick={() => handleItemClick(item)}
                      className="flex items-center gap-2.5 w-full text-left"
                    >
                      {content}
                    </button>
                  ) : (
                    <Link
                      href={item.url}
                      onClick={() => handleItemClick(item)}
                      className="flex items-center gap-2.5 w-full"
                    >
                      {content}
                    </Link>
                  )}
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
