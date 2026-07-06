import type { User } from "@/types";

/** Pre-seeded mock accounts — used by the demo role-switcher in useAuthStore. */
export const MOCK_USERS: Record<string, User> = {
  candidate: {
    id: "user_cand_1",
    email: "ahmed.hassan@example.com",
    role: "candidate",
    profileId: "cand_1",
    displayName: "Ahmed Hassan",
    avatarUrl: "https://i.pravatar.cc/300?img=1",
  },
  employer: {
    id: "user_emp_1",
    email: "mona.khaled@tahaluf.example",
    role: "employer",
    profileId: "co_tahaluf",
    displayName: "Mona Khaled",
    avatarUrl: "https://i.pravatar.cc/150?img=5",
  },
  organizer: {
    id: "user_org_1",
    email: "admin@usam.example",
    role: "organizer",
    profileId: "org_1",
    displayName: "USAM Admin",
    avatarUrl: "https://i.pravatar.cc/150?img=12",
  },
};
