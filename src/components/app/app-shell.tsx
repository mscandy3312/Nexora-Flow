"use client";

import {
  BarChart3,
  Bell,
  CheckSquare,
  ChevronDown,
  Kanban,
  LayoutDashboard,
  Menu,
  ScrollText,
  Search,
  Settings,
  Sparkles,
  Users,
  UsersRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { OrgSwitcher } from "@/components/app/org-switcher";
import { SignOutButton } from "@/components/app/sign-out-button";
import { ThemeToggle } from "@/components/app/theme-toggle";
import { LogoMark } from "@/components/brand/logo-mark";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Role } from "@/generated/prisma/enums";
import { can, roleLabels } from "@/lib/permissions";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  permission?: Parameters<typeof can>[1];
};

const primaryNav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/leads", label: "Prospectos", icon: Users, permission: "leads:read" },
  { href: "/pipeline", label: "Pipeline", icon: Kanban, permission: "pipeline:read" },
  { href: "/tasks", label: "Tareas", icon: CheckSquare, permission: "tasks:read" },
  { href: "/reports", label: "Reportes", icon: BarChart3, permission: "reports:read" },
];

const secondaryNav: NavItem[] = [
  { href: "/team", label: "Equipo", icon: UsersRound, permission: "members:read" },
  { href: "/audit", label: "Auditoría", icon: ScrollText, permission: "audit:read" },
  { href: "/settings", label: "Configuración", icon: Settings },
];

export type AppShellProps = {
  children: ReactNode;
  user: { name: string; email: string; image?: string | null };
  organization: { id: string; name: string; slug: string };
  role: Role;
  organizations: { id: string; name: string; role: string }[];
  unreadCount: number;
};

function NavLink({
  item,
  active,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={cn(
        "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
        active
          ? "bg-brand-soft text-brand-strong dark:bg-blue-950/70 dark:text-blue-300"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white",
      )}
    >
      <Icon
        className={cn(
          "h-4 w-4",
          active ? "text-brand" : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200",
        )}
      />
      {item.label}
    </Link>
  );
}

export function AppShell({
  children,
  user,
  organization,
  role,
  organizations,
  unreadCount,
}: AppShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const visiblePrimary = primaryNav.filter(
    (item) => !item.permission || can(role, item.permission),
  );
  const visibleSecondary = secondaryNav.filter(
    (item) => !item.permission || can(role, item.permission),
  );

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-4 dark:border-slate-800">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#080b20] shadow-lg shadow-blue/20">
            <LogoMark className="h-8 w-8" />
          </span>
          <span className="text-sm font-bold tracking-[0.14em] text-slate-950 uppercase dark:text-white">
            NEXORA <span className="text-brand">Flow</span>
          </span>
        </Link>
        <button
          type="button"
          className="ml-auto rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
          onClick={() => setMobileOpen(false)}
          aria-label="Cerrar menú"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="p-3">
        <OrgSwitcher currentOrganizationId={organization.id} organizations={organizations} />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        <p className="px-3 pt-3 pb-1 text-[10px] font-bold tracking-[0.18em] text-slate-400 uppercase">
          Operación
        </p>
        {visiblePrimary.map((item) => (
          <NavLink
            key={item.href}
            item={item}
            active={pathname === item.href || pathname.startsWith(`${item.href}/`)}
            onNavigate={() => setMobileOpen(false)}
          />
        ))}

        <p className="px-3 pt-5 pb-1 text-[10px] font-bold tracking-[0.18em] text-slate-400 uppercase">
          Administración
        </p>
        {visibleSecondary.map((item) => (
          <NavLink
            key={item.href}
            item={item}
            active={pathname === item.href || pathname.startsWith(`${item.href}/`)}
            onNavigate={() => setMobileOpen(false)}
          />
        ))}
      </nav>

      <div className="border-t border-slate-200 p-3 dark:border-slate-800">
        <div className="rounded-xl bg-gradient-to-br from-slate-950 to-slate-800 p-3.5 text-white">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5 text-teal" />
            Plan {organization.slug === "nexora-demo" ? "Team" : "Pro"}
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-white/60">
            Tu espacio está aislado y protegido por organización.
          </p>
          <Link
            href="/settings"
            className="mt-2.5 inline-flex text-[11px] font-semibold text-teal hover:text-white"
          >
            Revisar configuración →
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface text-slate-950 dark:bg-slate-950 dark:text-slate-100">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-slate-200 bg-white lg:block dark:border-slate-800 dark:bg-slate-900">
        {sidebar}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-[min(86vw,19rem)] border-r border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            {sidebar}
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/80">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menú"
            >
              <Menu />
            </Button>

            <form action="/leads" className="relative hidden max-w-md flex-1 sm:block">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                name="q"
                placeholder="Buscar prospectos, empresas o etiquetas…"
                className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-9 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue focus:bg-white focus:ring-2 focus:ring-blue/15 dark:border-slate-800 dark:bg-slate-900 dark:focus:bg-slate-900"
              />
            </form>

            <div className="ml-auto flex items-center gap-1.5">
              <ThemeToggle />
              <Link
                href="/notifications"
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                aria-label={`Notificaciones (${unreadCount} sin leer)`}
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 ? (
                  <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                ) : null}
              </Link>

              <details className="group relative">
                <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-2 py-1.5 transition hover:bg-slate-100 dark:hover:bg-slate-800 [&::-webkit-details-marker]:hidden">
                  <Avatar name={user.name} src={user.image} size="sm" />
                  <span className="hidden text-left md:block">
                    <span className="block max-w-32 truncate text-xs font-semibold text-slate-900 dark:text-white">
                      {user.name}
                    </span>
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400">
                      {roleLabels[role]}
                    </span>
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </summary>
                <div className="absolute right-0 z-40 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
                  <div className="rounded-lg bg-slate-50 px-3 py-2.5 dark:bg-slate-800/70">
                    <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {user.email}
                    </p>
                    <Badge className="mt-2 bg-brand-soft text-brand-strong dark:bg-blue-950 dark:text-blue-300">
                      {roleLabels[role]}
                    </Badge>
                  </div>
                  <div className="mt-1 space-y-0.5">
                    <Link
                      href="/settings"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <Settings className="h-4 w-4" /> Mi cuenta
                    </Link>
                    <SignOutButton />
                  </div>
                </div>
              </details>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
