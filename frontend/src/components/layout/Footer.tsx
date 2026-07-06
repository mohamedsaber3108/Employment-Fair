import { Link } from "@tanstack/react-router";
import { Linkedin, Instagram } from "lucide-react";
import { UsamLogo } from "@/assets/logo/usam-logo";
import { LanguageToggle } from "@/components/common/LanguageToggle";

interface FooterLink {
  label: string;
  to?: "/" | "/about" | "/companies" | "/contact" | "/register" | "/auth";
  href?: string;
}

const COLS: Array<{ title: string; links: FooterLink[] }> = [
  {
    title: "The Fair",
    links: [
      { label: "About", to: "/about" },
      { label: "Agenda", href: "#agenda" },
      { label: "Companies", to: "/companies" },
      { label: "Venue & Access", href: "#venue" },
    ],
  },
  {
    title: "For Candidates",
    links: [
      { label: "Register", to: "/register" },
      { label: "How it Works", href: "/#how-it-works" },
      { label: "AI Concierge", href: "/#ai-concierge" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    title: "For Employers",
    links: [
      { label: "Participate", to: "/register" },
      { label: "Booth Packages", href: "/#sponsors" },
      { label: "Sponsor", to: "/contact" },
      { label: "Contact", to: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "#privacy" },
      { label: "Terms of Use", href: "#terms" },
      { label: "Accessibility", href: "#a11y" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-usam-primary text-usam-light">
      <div className="usam-pattern-dark">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-6 py-16 md:grid-cols-5">
          <div className="md:col-span-1">
            <UsamLogo variant="white" className="h-7 w-auto" />
            <p className="mt-4 font-display text-base font-semibold text-white">
              Implement Fair
            </p>
            <p className="mt-1 text-xs text-usam-accent-soft">
              Powered by USAM Platform
            </p>
          </div>

          {COLS.map((col) => (
            <div key={col.title}>
              <h4 className="usam-section-label text-white/90" style={{ color: "#becfcf" }}>
                {col.title}
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.to ? (
                      <Link
                        to={l.to}
                        className="text-usam-accent-soft hover:text-white"
                      >
                        {l.label}
                      </Link>
                    ) : (
                      <a
                        href={l.href}
                        className="text-usam-accent-soft hover:text-white"
                      >
                        {l.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-6 py-6 text-xs text-usam-accent-soft md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <p dir="rtl" lang="ar" className="font-[Noto_Kufi_Arabic] text-sm">
                فرصتك المهنية تبدأ هنا · Implement Fair · القاهرة
              </p>
              <p>
                © {new Date().getFullYear()} USAM Platform. Implement Fair is
                an MSME-registered career event in Egypt.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <LanguageToggle variant="dark" />
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="rounded p-1.5 text-usam-accent-soft hover:bg-white/10 hover:text-white"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="rounded p-1.5 text-usam-accent-soft hover:bg-white/10 hover:text-white"
              >
                <Instagram className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
