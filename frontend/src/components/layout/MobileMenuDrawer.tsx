import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import {
  LayoutDashboard,
  Store,
  Users,
  Workflow,
  BarChart3,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { UsamLogo } from "@/assets/logo/usam-logo";

const ITEMS = [
  { to: "/employer", label: "Overview", icon: LayoutDashboard },
  { to: "/employer/booth", label: "Booth", icon: Store },
  { to: "/employer/talent", label: "Talent", icon: Users },
  { to: "/employer/operations", label: "Operations", icon: Workflow },
  { to: "/employer/analytics", label: "Analytics", icon: BarChart3 },
];

/** Hamburger drawer used on mobile for the employer workspace. */
export function MobileMenuDrawer() {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          aria-label="Open menu"
          className="inline-flex h-11 w-11 items-center justify-center rounded-md text-foreground hover:bg-muted md:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden />
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 p-0">
        <SheetHeader className="border-b border-border p-4">
          <SheetTitle className="flex items-center gap-2">
            <UsamLogo className="h-6 w-auto" />
          </SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col p-3">
          {ITEMS.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
              <Icon className="h-4 w-4" aria-hidden />
              {label}
            </Link>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
