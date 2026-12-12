import { useState, type ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import {
  Activity,
  Bell,
  Bug,
  ChartNoAxesCombined,
  ChevronDown,
  ClipboardCheck,
  Command,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  Menu,
  Settings2,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";

import { useWorkspace } from "@/data/workspace-store";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type WorkspacePath = "/" | "/projects" | "/tasks" | "/team" | "/test-cases" | "/test-runs" | "/defects" | "/reports" | "/activity" | "/notifications" | "/settings";
type NavigationItem = { label: string; to: WorkspacePath; icon: typeof LayoutDashboard };

const navigation: { label: string; items: NavigationItem[] }[] = [
  {
    label: "WORKSPACE",
    items: [
      { label: "Overview", to: "/", icon: LayoutDashboard },
      { label: "Projects", to: "/projects", icon: FolderKanban },
      { label: "Tasks", to: "/tasks", icon: ListTodo },
      { label: "Team", to: "/team", icon: Users },
    ],
  },
  {
    label: "QUALITY",
    items: [
      { label: "Test cases", to: "/test-cases", icon: ClipboardCheck },
      { label: "Test runs", to: "/test-runs", icon: ShieldCheck },
      { label: "Defects", to: "/defects", icon: Bug },
      { label: "Reports", to: "/reports", icon: ChartNoAxesCombined },
    ],
  },
  {
    label: "GENERAL",
    items: [
      { label: "Activity", to: "/activity", icon: Activity },
      { label: "Notifications", to: "/notifications", icon: Bell },
      { label: "Settings", to: "/settings", icon: Settings2 },
    ],
  },
];

function NavGroups({ pathname, onNavigate }: { pathname: string; onNavigate: () => void }) {
  const { notifications } = useWorkspace();
  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <nav className="space-y-7" aria-label="Workspace navigation">
      {navigation.map((group) => (
        <div key={group.label}>
          <p className="mb-2 px-3 text-[10px] font-semibold tracking-[0.12em] text-sidebar-foreground/50">{group.label}</p>
      <div className="space-y-1">
            {group.items.map((item) => {
              const active = pathname === item.to;
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={onNavigate}
                  className={cn(
                    "flex min-h-10 items-center gap-3 rounded-md border-l-2 px-2.5 text-sm transition-colors",
                    active
                      ? "border-sidebar-primary bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                      : "border-transparent text-sidebar-foreground/75 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground",
                  )}
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span className="flex-1">{item.label}</span>
                  {item.label === "Notifications" && unreadCount > 0 && (
                    <span className="min-w-5 rounded bg-sidebar-primary px-1 text-center text-[10px] font-semibold leading-5 text-sidebar-primary-foreground">
                      {unreadCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

function SidebarContent({ pathname, onNavigate }: { pathname: string; onNavigate: () => void }) {
  const { role } = useWorkspace();
  return (
    <>
      <Link to="/" className="mb-8 flex items-center gap-3 px-2" onClick={onNavigate}>
        <span className="grid size-9 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
          <Command className="size-5" />
        </span>
        <span>
          <span className="block text-base font-semibold leading-tight text-sidebar-foreground">DevFlow</span>
          <span className="mt-1 block text-[10px] text-sidebar-foreground/55">Delivery workspace</span>
        </span>
      </Link>
      <NavGroups pathname={pathname} onNavigate={onNavigate} />
      <div className="mt-auto border-t border-sidebar-border pt-4">
        <div className="flex items-center gap-3 px-2 py-2">
          <Avatar className="size-9 border border-sidebar-border">
            <AvatarFallback className="bg-sidebar-accent text-xs text-sidebar-foreground">AM</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-sidebar-foreground">Alex Morgan</p>
            <p className="truncate text-[10px] text-sidebar-foreground/55">{role}</p>
          </div>
          <ChevronDown className="size-4 text-sidebar-foreground/50" />
        </div>
        <Link to="/login" className="mt-2 block px-3 py-2 text-xs text-sidebar-foreground/55 hover:text-sidebar-foreground" onClick={onNavigate}>
          Switch demo account
        </Link>
      </div>
    </>
  );
}

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const { notifications } = useWorkspace();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-sidebar-border/70 bg-sidebar px-4 py-6 lg:flex">
        <SidebarContent pathname={location.pathname} onNavigate={() => setMobileOpen(false)} />
      </aside>
      {mobileOpen && (
        <div className="absolute inset-x-0 top-14 z-40 border-b bg-sidebar px-4 py-5 shadow-lg lg:hidden">
          <div className="mb-4 flex justify-end">
            <Button variant="ghost" size="icon" aria-label="Close navigation" onClick={() => setMobileOpen(false)}>
              <X />
            </Button>
          </div>
          <SidebarContent pathname={location.pathname} onNavigate={() => setMobileOpen(false)} />
        </div>
      )}
      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b bg-card/95 px-4 backdrop-blur lg:h-16 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Button className="lg:hidden" variant="ghost" size="icon" aria-label="Open navigation" onClick={() => setMobileOpen((value) => !value)}>
              <Menu />
            </Button>
            <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
              <span>Workspace</span><span>/</span>
              <span className="truncate font-medium text-foreground">{navigation.flatMap((group) => group.items).find((item) => item.to === location.pathname)?.label ?? "Overview"}</span>
            </div>
            <span className="truncate text-sm font-semibold sm:hidden">DevFlow</span>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="icon" aria-label="Notifications" className="relative">
              <Link to="/notifications">
                <Bell />
                {notifications.some((item) => !item.read) && <span className="absolute right-2 top-2 size-2 rounded-full bg-destructive" />}
              </Link>
            </Button>
            <div className="hidden items-center gap-2 border-l pl-3 sm:flex">
              <Avatar className="size-8">
                <AvatarFallback className="bg-accent text-xs font-medium text-accent-foreground">AM</AvatarFallback>
              </Avatar>
              <div className="hidden text-left md:block">
                <p className="text-xs font-medium leading-4">Alex Morgan</p>
                <p className="text-[10px] text-muted-foreground">Demo workspace</p>
              </div>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1600px] px-4 py-8 md:px-8 md:py-10">{children}</main>
      </div>
    </div>
  );
}