import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { OwnerSidebar } from "@/components/layout/OwnerSidebar";
import { TabletRequiredGate } from "@/components/layout/TabletRequiredGate";

export const Route = createFileRoute("/owner")({
  component: OwnerLayout,
});

function OwnerLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (pathname === "/owner/login") return <Outlet />;

  return (
    <>
      <TabletRequiredGate />
      <SidebarProvider>
        <div className="hidden min-h-dvh w-full bg-[#f5f6f5] text-foreground sm:flex">
          <OwnerSidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="flex h-12 items-center border-b border-border bg-white px-3">
              <SidebarTrigger />
              <span className="ml-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                USAM · Platform Owner
              </span>
            </header>
            <main id="main-content" className="min-w-0 flex-1">
              <Outlet />
            </main>
          </div>
        </div>
      </SidebarProvider>
    </>
  );
}
