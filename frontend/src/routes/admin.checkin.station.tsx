import { createFileRoute } from "@tanstack/react-router";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { ComingSoonState } from "@/components/data-display/ComingSoonState";

export const Route = createFileRoute("/admin/checkin/station")({
  component: PlaceholderPage,
});

function PlaceholderPage() {
  return (
    <PageWrapper title="Check-in Station" description="Tablet station for badge check-in.">
      <ComingSoonState feature="Check-in Station" />
    </PageWrapper>
  );
}
