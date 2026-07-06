import { Bell, Calendar, Compass, FileText, Inbox, Star, Users } from "lucide-react";
import { EmptyState } from "./EmptyState";

export const EmptyMatches = () => (
  <EmptyState
    icon={Compass}
    title="No matches yet"
    description="Complete your profile to see your fair matches."
  />
);

export const EmptyMeetings = () => (
  <EmptyState
    icon={Calendar}
    title="No meetings booked"
    description="Browse companies attending the fair and book a meeting."
  />
);

export const EmptyApplications = () => (
  <EmptyState
    icon={FileText}
    title="No applications yet"
    description="Apply to open positions at the fair booths."
  />
);

export const EmptyConnections = () => (
  <EmptyState
    icon={Users}
    title="No connections yet"
    description="Your connections from the fair will appear here."
  />
);

export const EmptyLeads = () => (
  <EmptyState
    icon={Inbox}
    title="No leads yet"
    description="Candidate interactions will appear here once the fair starts."
  />
);

export const EmptyShortlist = () => (
  <EmptyState
    icon={Star}
    title="Shortlist is empty"
    description="Add candidates to your shortlist while reviewing profiles."
  />
);

export const EmptyNotifications = () => (
  <EmptyState
    icon={Bell}
    title="You are all caught up"
    description="New notifications will appear here."
  />
);
