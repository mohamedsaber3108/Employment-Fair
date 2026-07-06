import { createFileRoute } from "@tanstack/react-router";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { ComingSoonState } from "@/components/data-display/ComingSoonState";

export const Route = createFileRoute("/admin/settings")({
  component: PlaceholderPage,
});

function PlaceholderPage() {
  return (
    <PageWrapper title="Settings" description="Platform settings.">
      <ComingSoonState feature="Settings" />
    </PageWrapper>
  );
}
