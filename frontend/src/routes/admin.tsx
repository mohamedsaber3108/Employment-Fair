import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { TabletRequiredGate } from "@/components/layout/TabletRequiredGate";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const standalone =
    pathname === "/admin/login" ||
    /^\/admin\/events\/[^/]+\/checkin$/.test(pathname);

  if (standalone) return <Outlet />;

  return (
    <>
      <TabletRequiredGate />
      <div className="hidden min-h-dvh bg-[#f5f6f5] text-foreground sm:flex">
        <AdminSidebar />
        <main id="main-content" className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </>
  );
}
