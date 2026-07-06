import { createFileRoute } from "@tanstack/react-router";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { ComingSoonState } from "@/components/data-display/ComingSoonState";

export const Route = createFileRoute("/about")({
  component: PlaceholderPage,
});

function PlaceholderPage() {
  return (
    <PageWrapper title="About USAM" description="Our mission: better career starts for Arab students.">
      <ComingSoonState feature="About USAM" />
    </PageWrapper>
  );
}
