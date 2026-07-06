import { createFileRoute } from "@tanstack/react-router";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { ComingSoonState } from "@/components/data-display/ComingSoonState";

export const Route = createFileRoute("/admin/analytics")({
  component: PlaceholderPage,
});

function PlaceholderPage() {
  return (
    <PageWrapper title="Platform Analytics" description="Cross-event KPIs and growth.">
      <ComingSoonState feature="Platform Analytics" />
    </PageWrapper>
  );
}
