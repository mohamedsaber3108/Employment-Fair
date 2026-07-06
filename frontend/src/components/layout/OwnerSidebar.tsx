import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  Award,
  Building2,
  CalendarRange,
  CreditCard,
  Globe,
  LogOut,
  Settings,
  Shield,
  ToggleLeft,
  Users,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useAuthStore } from "@/stores/useAuthStore";

const ITEMS: Array<{ title: string; url: string; icon: typeof Globe }> = [
  { title: "Platform Overview", url: "/owner", icon: Globe },
  { title: "All Events", url: "/owner/events", icon: CalendarRange },
  { title: "All Companies", url: "/owner/companies", icon: Building2 },
  { title: "All Users", url: "/owner/users", icon: Users },
  { title: "Revenue & Billing", url: "/owner/billing", icon: CreditCard },
  { title: "Sponsor Packages", url: "/owner/sponsors", icon: Award },
  { title: "Feature Flags", url: "/owner/features", icon: ToggleLeft },
  { title: "Content Moderation", url: "/owner/moderation", icon: Shield },
  { title: "Platform Settings", url: "/owner/settings", icon: Settings },
  { title: "System Health", url: "/owner/health", icon: Activity },
];

export function OwnerSidebar() {
  const pathname = useRouterState({
    select: (s) => s.location.pathname,
  });
  const logout = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.currentUser);

  return (
    <Sidebar
      collapsible="icon"
      className="!bg-[#061f1e] text-[#ececec] [&_*]:!text-[#ececec]"
    >
      <SidebarHeader className="border-b border-white/5 px-4 py-4">
        <p className="font-display text-lg font-semibold tracking-tight">USAM</p>
        <p className="text-xs text-white/60">Platform Admin</p>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {ITEMS.map((it) => {
                const active = pathname === it.url;
                return (
                  <SidebarMenuItem key={it.url}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      className="data-[active=true]:!bg-white/10 hover:!bg-white/5"
                    >
                      <Link to={it.url}>
                        <it.icon className="h-4 w-4" />
                        <span>{it.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-white/5 px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs">{user?.displayName ?? "Owner"}</span>
          <button
            type="button"
            onClick={logout}
            aria-label="Log out"
            className="rounded-md p-1.5 hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
