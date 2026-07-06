import { createFileRoute } from "@tanstack/react-router";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { ComingSoonState } from "@/components/data-display/ComingSoonState";

export const Route = createFileRoute("/fair/$eventId/announcements")({
  component: PlaceholderPage,
});

function PlaceholderPage() {
  return (
    <PageWrapper title="Announcements" description="Organizer announcements during the fair.">
      <ComingSoonState feature="Announcements" />
    </PageWrapper>
  );
}
