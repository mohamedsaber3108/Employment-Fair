import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

type ModalKey =
  | "auth"
  | "apply"
  | "cv-drop"
  | "book-meeting"
  | "rate-meeting"
  | "match-breakdown"
  | "speed-networking"
  | "interview-invite"
  | "offer-celebration"
  | null;

type DrawerKey =
  | "notifications"
  | "filters"
  | "candidate-profile"
  | "company-profile"
  | "session-detail"
  | null;

interface ToastItem {
  id: string;
  title: string;
  body?: string;
  variant?: "default" | "success" | "error" | "info";
}

type Theme = "light" | "dark" | "system";
type Language = "en" | "ar";

interface UIState {
  // modals
  activeModal: ModalKey;
  modalData: unknown;
  openModal: (key: Exclude<ModalKey, null>, data?: unknown) => void;
  closeModal: () => void;

  // drawers
  activeDrawer: DrawerKey;
  drawerData: unknown;
  openDrawer: (key: Exclude<DrawerKey, null>, data?: unknown) => void;
  closeDrawer: () => void;

  // sidebar
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;

  // toasts (auto-dismiss 4s)
  toastQueue: ToastItem[];
  addToast: (t: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;

  // settings (persisted)
  theme: Theme;
  language: Language;
  reduceMotion: boolean;
  setTheme: (t: Theme) => void;
  setLanguage: (l: Language) => void;
  setReduceMotion: (v: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      activeModal: null,
      modalData: null,
      openModal: (key, data) => set({ activeModal: key, modalData: data ?? null }),
      closeModal: () => set({ activeModal: null, modalData: null }),

      activeDrawer: null,
      drawerData: null,
      openDrawer: (key, data) => set({ activeDrawer: key, drawerData: data ?? null }),
      closeDrawer: () => set({ activeDrawer: null, drawerData: null }),

      sidebarCollapsed: false,
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

      toastQueue: [],
      addToast: (t) => {
        const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
        set((s) => ({ toastQueue: [...s.toastQueue, { id, ...t }] }));
        if (typeof window !== "undefined") {
          window.setTimeout(() => get().dismissToast(id), 4000);
        }
      },
      dismissToast: (id) =>
        set((s) => ({ toastQueue: s.toastQueue.filter((t) => t.id !== id) })),

      theme: "light",
      language: "en",
      reduceMotion: false,
      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => set({ language }),
      setReduceMotion: (reduceMotion) => set({ reduceMotion }),
    }),
    {
      name: "usam_ui",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        theme: s.theme,
        language: s.language,
        reduceMotion: s.reduceMotion,
        sidebarCollapsed: s.sidebarCollapsed,
      }),
    },
  ),
);
