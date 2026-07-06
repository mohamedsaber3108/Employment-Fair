import { createFileRoute } from "@tanstack/react-router";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { ComingSoonState } from "@/components/data-display/ComingSoonState";

export const Route = createFileRoute("/candidate/sessions")({
  component: PlaceholderPage,
});

function PlaceholderPage() {
  return (
    <PageWrapper title="My Sessions" description="Sessions you've saved or attended.">
      <ComingSoonState feature="My Sessions" />
    </PageWrapper>
  );
}
