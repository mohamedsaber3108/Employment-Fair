import { useEffect } from "react";
import { createFileRoute, Outlet } from "@tanstack/react-router";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { TopBar } from "@/components/layout/TopBar";
import { AIConciergeWidget } from "@/components/usam/AIConciergeWidget";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { SkipToContent } from "@/components/common/SkipToContent";
import { useBadgeToasts } from "@/hooks/useBadgeToasts";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useNotificationStore } from "@/stores/useNotificationStore";
import { useEventStore } from "@/stores/useEventStore";
import { MOCK_COMPANIES } from "@/data/companies";

export const Route = createFileRoute("/candidate")({
  component: CandidateLayout,
});

function CandidateLayout() {
  useBadgeToasts();
  useEffect(() => {
    const cs = useCandidateStore.getState();
    const evt = useEventStore.getState().currentEvent();
    const ns = useNotificationStore.getState();
    ns.initSimulations({
      fairStartIso: evt.startDate,
      userId: `user_${cs.profile.id}`,
      meetings: cs.meetings.map((m) => ({
        id: m.id,
        slot: m.slot,
        companyName:
          MOCK_COMPANIES.find((c) => c.id === m.companyId)?.name ?? "Company",
      })),
    });
  }, []);
  return (
    <div className="flex min-h-dvh bg-background text-foreground">
      <SkipToContent />
      <DashboardSidebar role="candidate" />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main id="main-content" className="flex-1 pb-20 md:pb-0">
          <Outlet />
        </main>
      </div>
      <AIConciergeWidget />
      <MobileBottomNav />
    </div>
  );
}
