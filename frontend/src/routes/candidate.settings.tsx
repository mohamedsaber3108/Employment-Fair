import { createFileRoute } from "@tanstack/react-router";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { ComingSoonState } from "@/components/data-display/ComingSoonState";

export const Route = createFileRoute("/candidate/settings")({
  component: PlaceholderPage,
});

function PlaceholderPage() {
  return (
    <PageWrapper title="Settings" description="Privacy, notifications, account.">
      <ComingSoonState feature="Settings" />
    </PageWrapper>
  );
}
