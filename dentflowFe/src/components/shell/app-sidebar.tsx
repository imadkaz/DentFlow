"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Calendar,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  UserCog,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { NAV_ITEMS, canAccess } from "@/lib/permissions";
import { useCurrentMembership } from "@/context/membership-context";
import { cn } from "@/lib/cn";

const NAV_ICONS: Record<string, LucideIcon> = {
  "/dashboard": LayoutDashboard,
  "/appointments": Calendar,
  "/patients": Users,
  "/treatment-plans": ClipboardList,
  "/billing": CreditCard,
  "/team": UserCog,
  "/settings": Settings,
};

type Props = {
  mobileOpen: boolean;
  collapsed: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
};

export function AppSidebar({
  mobileOpen,
  collapsed,
  onClose,
  onToggleCollapse,
}: Props) {
  const pathname = usePathname() ?? "";
  const { role, clinic } = useCurrentMembership();

  const visibleItems = NAV_ITEMS.filter(
    (item) => role && canAccess(item.area, role),
  );

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex w-(--width-sidebar) shrink-0 flex-col bg-sidebar text-sidebar-text transition-[width,transform] duration-200 ease-out lg:static lg:translate-x-0",
        mobileOpen ? "translate-x-0" : "-translate-x-full",
        collapsed && "lg:w-[76px]",
      )}
      aria-label="Clinic navigation"
    >
      <div
        className={cn(
          "flex h-16 items-center justify-between border-b border-white/10 px-4",
          collapsed && "lg:justify-center lg:px-2",
        )}
      >
        <Link
          href="/dashboard"
          onClick={onClose}
          title="DentFlow"
          className="flex items-center gap-2.5 overflow-hidden text-white no-underline hover:no-underline"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-accent/20 text-accent-soft ring-1 ring-accent/30">
            <Activity className="size-4" />
          </span>
          <span
            className={cn(
              "flex flex-col whitespace-nowrap",
              collapsed && "lg:hidden",
            )}
          >
            <span className="font-heading text-base font-semibold leading-tight text-white">
              DentFlow
            </span>
            <span className="text-[11px] leading-tight text-sidebar-muted">
              Clinic Operations
            </span>
          </span>
        </Link>

        {/* Mobile close button */}
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-sidebar-muted hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close navigation"
        >
          <X className="size-4" />
        </button>

        {/* Desktop collapse button (shown inside header when expanded) */}
        {!collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden rounded-lg p-1.5 text-sidebar-muted transition-colors hover:bg-white/10 hover:text-white lg:inline-flex"
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
          >
            <PanelLeftClose className="size-4" />
          </button>
        ) : null}
      </div>

      <nav
        className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4"
        aria-label="Main"
      >
        <p
          className={cn(
            "mb-1.5 px-3 text-[11px] font-medium uppercase tracking-wider text-sidebar-muted",
            collapsed && "lg:sr-only",
          )}
        >
          Workspace
        </p>
        {visibleItems.map((item) => {
          const Icon = NAV_ICONS[item.href] ?? LayoutDashboard;
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              title={collapsed ? item.label : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium no-underline transition-colors hover:no-underline",
                collapsed && "lg:justify-center lg:px-0",
                isActive
                  ? "bg-[var(--sidebar-active)] text-white"
                  : "text-sidebar-text hover:bg-white/5 hover:text-white",
              )}
            >
              <Icon
                className={cn(
                  "size-4 shrink-0 transition-colors",
                  isActive
                    ? "text-accent-soft"
                    : "text-sidebar-muted group-hover:text-sidebar-text",
                )}
              />
              <span className={cn("truncate", collapsed && "lg:hidden")}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Footer: expand button when collapsed, clinic badge when expanded */}
      <div className="border-t border-white/10 p-3">
        {collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden w-full items-center justify-center rounded-xl py-2 text-sidebar-muted transition-colors hover:bg-white/10 hover:text-white lg:flex"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <PanelLeftOpen className="size-4" />
          </button>
        ) : null}

        {clinic ? (
          <div
            className={cn(
              "rounded-xl bg-white/5 px-3 py-2.5",
              collapsed && "lg:hidden",
            )}
          >
            <p className="truncate text-xs font-medium text-white">
              {clinic.name}
            </p>
            <p className="mt-0.5 text-[11px] capitalize text-sidebar-muted">
              {role ?? "Member"} workspace
            </p>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
