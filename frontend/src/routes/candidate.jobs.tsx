import { createFileRoute } from "@tanstack/react-router";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { ComingSoonState } from "@/components/data-display/ComingSoonState";

export const Route = createFileRoute("/candidate/jobs")({
  component: PlaceholderPage,
});

function PlaceholderPage() {
  return (
    <PageWrapper title="Browse Roles" description="Open roles from companies at the fair.">
      <ComingSoonState feature="Browse Roles" />
    </PageWrapper>
  );
}
