import { createFileRoute } from "@tanstack/react-router";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { ComingSoonState } from "@/components/data-display/ComingSoonState";

export const Route = createFileRoute("/candidate/interviews")({
  component: PlaceholderPage,
});

function PlaceholderPage() {
  return (
    <PageWrapper title="Interviews" description="Pipeline of upcoming and completed interviews.">
      <ComingSoonState feature="Interviews" />
    </PageWrapper>
  );
}
