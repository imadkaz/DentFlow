"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  ChevronDown,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
} from "lucide-react";
import { toast } from "sonner";
import { useCurrentMembership } from "@/context/membership-context";
import { authApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Can } from "@/components/auth/can";
import { Avatar } from "@/components/ui/primitives";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Props = {
  collapsed: boolean;
  onMenuClick: () => void;
  onToggleCollapse: () => void;
};

function getInitials(first?: string, last?: string) {
  const f = first?.[0] ?? "";
  const l = last?.[0] ?? "";
  return (f + l).toUpperCase() || "U";
}

export function AppTopbar({
  collapsed,
  onMenuClick,
  onToggleCollapse,
}: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, clinic, role, memberships, setClinicId } =
    useCurrentMembership();
  const [patientQ, setPatientQ] = useState("");

  const logout = useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: async () => {
      await queryClient.clear();
      toast.success("Signed out");
      router.replace("/login");
    },
  });

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-surface/95 px-4 backdrop-blur-xs lg:px-6">
      {/* Mobile drawer toggle */}
      <Button
        variant="outline"
        size="icon"
        className="lg:hidden"
        onClick={onMenuClick}
        aria-label="Toggle navigation"
      >
        <Menu className="size-4" />
      </Button>

      {/* Desktop sidebar collapse/expand toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="hidden text-muted hover:text-text lg:inline-flex"
        onClick={onToggleCollapse}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? (
          <PanelLeftOpen className="size-4" />
        ) : (
          <PanelLeftClose className="size-4" />
        )}
      </Button>

      <div className="hidden items-center gap-2 sm:flex">
        <Building2 className="size-4 text-muted" />
        {memberships.length > 1 ? (
          <label className="flex items-center">
            <span className="sr-only">Active clinic</span>
            <select
              className="h-9 rounded-xl border border-border bg-background px-3 text-sm font-medium text-text focus:border-primary focus:outline-none"
              value={clinic?.id ?? ""}
              onChange={(e) => void setClinicId(e.target.value)}
            >
              {memberships.map((m) => (
                <option key={m.clinic_id} value={m.clinic_id}>
                  {m.clinic.name}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <p className="text-sm font-medium text-text">{clinic?.name}</p>
        )}
      </div>

      <form
        className="relative flex min-w-0 flex-1 max-w-md lg:ml-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (patientQ.trim()) {
            router.push(`/patients?q=${encodeURIComponent(patientQ.trim())}`);
          }
        }}
      >
        <label className="sr-only" htmlFor="global-patient-search">
          Search patients
        </label>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          id="global-patient-search"
          className="h-9 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-sm text-text placeholder:text-muted focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
          placeholder="Search patients by name, ID, or phone…"
          value={patientQ}
          onChange={(e) => setPatientQ(e.target.value)}
        />
      </form>

      <div className="ml-auto flex items-center gap-2.5">
        <Can area="appointments">
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link
              href="/appointments/new"
              className="text-white no-underline hover:no-underline"
            >
              <Plus className="size-4" />
              New appointment
            </Link>
          </Button>
        </Can>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2.5 rounded-xl border border-border bg-surface py-1 pl-1.5 pr-2.5 text-left transition-colors hover:bg-primary-soft/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            >
              <Avatar className="size-7 text-[11px]">
                {getInitials(user?.first_name, user?.last_name)}
              </Avatar>
              <div className="hidden text-left md:block">
                <p className="text-xs font-medium leading-tight text-text">
                  {user ? `${user.first_name} ${user.last_name}` : "Loading…"}
                </p>
                <p className="text-[11px] capitalize leading-tight text-muted">
                  {role ?? "Member"}
                </p>
              </div>
              <ChevronDown className="size-3.5 text-muted" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <p className="text-sm font-medium text-text">
                {user ? `${user.first_name} ${user.last_name}` : "Account"}
              </p>
              <p className="truncate text-xs text-muted">{user?.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link
                href="/settings"
                className="text-text no-underline hover:no-underline"
              >
                <Settings className="size-4 text-muted" />
                Clinic settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => logout.mutate()}
              className="text-danger focus:bg-danger/10 focus:text-danger"
            >
              <LogOut className="size-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
