import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User, UserRole } from "@/types";
import { MOCK_USERS } from "@/data/users";

/**
 * Auth store — mock-only (no backend).
 * `demoLogin` is the "instant access" button used by the marketing landing.
 */
interface AuthState {
  currentUser: User | null;
  role: UserRole | null;
  isLoggedIn: boolean;
  isAuthenticated: boolean; // alias used by guards
  isLoading: boolean;
  login: (email: string, role: UserRole) => Promise<void>;
  /** Instant demo access — no async, no validation. */
  demoLogin: (role: UserRole) => void;
  logout: () => void;
  /** Demo helper — switches identity without re-login. */
  switchRole: (role: UserRole) => void;
}

function userForRole(role: UserRole): User {
  return MOCK_USERS[role];
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      currentUser: null,
      role: null,
      isLoggedIn: false,
      isAuthenticated: false,
      isLoading: false,
      login: async (_email, role) => {
        set({ isLoading: true });
        await new Promise((r) => setTimeout(r, 400));
        const user = userForRole(role);
        set({
          currentUser: user,
          role,
          isLoggedIn: true,
          isAuthenticated: true,
          isLoading: false,
        });
      },
      demoLogin: (role) => {
        const user = userForRole(role);
        set({
          currentUser: user,
          role,
          isLoggedIn: true,
          isAuthenticated: true,
          isLoading: false,
        });
      },
      logout: () =>
        set({
          currentUser: null,
          role: null,
          isLoggedIn: false,
          isAuthenticated: false,
        }),
      switchRole: (role) => {
        const user = userForRole(role);
        set({
          currentUser: user,
          role,
          isLoggedIn: true,
          isAuthenticated: true,
        });
      },
    }),
    { name: "usam_auth" },
  ),
);
