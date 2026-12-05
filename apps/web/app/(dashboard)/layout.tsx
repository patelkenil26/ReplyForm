import { AppSidebar } from "~/components/app-sidebar";
import { SiteHeader } from "~/components/site-header";
import { SidebarInset, SidebarProvider } from "~/components/ui/sidebar";
import { DashboardAuthGuard } from "~/components/auth/dashboard-auth-guard";
import { landingTheme } from "~/config/landing-theme";
import { ReportIssueDialog } from "~/components/support/report-issue-dialog";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardAuthGuard>
      <SidebarProvider
        data-app="studio"
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 58)",
            "--header-height": "calc(var(--spacing) * 16)",
          } as React.CSSProperties
        }
      >
        <AppSidebar />
        <SidebarInset className={`relative min-w-0 ${landingTheme.selection}`}>
          <SiteHeader />
          <ReportIssueDialog />
          <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2">{children}</div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </DashboardAuthGuard>
  );
}
