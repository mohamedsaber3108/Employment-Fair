import { createFileRoute } from "@tanstack/react-router";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { ComingSoonState } from "@/components/data-display/ComingSoonState";

export const Route = createFileRoute("/sessions")({
  component: PlaceholderPage,
});

function PlaceholderPage() {
  return (
    <PageWrapper title="Sessions" description="Talks, panels, and workshops across USAM fairs.">
      <ComingSoonState feature="Sessions" />
    </PageWrapper>
  );
}
