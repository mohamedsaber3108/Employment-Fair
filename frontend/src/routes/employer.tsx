import { createFileRoute, Outlet } from "@tanstack/react-router";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { TopBar } from "@/components/layout/TopBar";
import { MobileMenuDrawer } from "@/components/layout/MobileMenuDrawer";
import { SkipToContent } from "@/components/common/SkipToContent";

export const Route = createFileRoute("/employer")({
  component: EmployerLayout,
});

function EmployerLayout() {
  return (
    <div className="flex min-h-dvh bg-background text-foreground">
      <SkipToContent />
      <DashboardSidebar role="employer" />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center md:hidden">
          <MobileMenuDrawer />
        </div>
        <TopBar />
        <main id="main-content" className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
