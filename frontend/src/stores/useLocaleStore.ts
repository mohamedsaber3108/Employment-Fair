import { create } from "zustand";

export type Locale = "en" | "ar";

interface LocaleState {
  locale: Locale;
  dir: "ltr" | "rtl";
  setLocale: (l: Locale) => void;
  toggle: () => void;
}

function apply(locale: Locale) {
  if (typeof document === "undefined") return;
  const dir = locale === "ar" ? "rtl" : "ltr";
  document.documentElement.dir = dir;
  document.documentElement.lang = locale;
}

export const useLocaleStore = create<LocaleState>((set, get) => ({
  locale: "en",
  dir: "ltr",
  setLocale: (l) => {
    apply(l);
    set({ locale: l, dir: l === "ar" ? "rtl" : "ltr" });
  },
  toggle: () => {
    const next: Locale = get().locale === "en" ? "ar" : "en";
    get().setLocale(next);
  },
}));
