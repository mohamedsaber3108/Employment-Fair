import { createFileRoute } from "@tanstack/react-router";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { ComingSoonState } from "@/components/data-display/ComingSoonState";

export const Route = createFileRoute("/candidate/companies")({
  component: PlaceholderPage,
});

function PlaceholderPage() {
  return (
    <PageWrapper title="Browse Companies" description="Companies attending the current fair.">
      <ComingSoonState feature="Browse Companies" />
    </PageWrapper>
  );
}
