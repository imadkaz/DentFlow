"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { canAccessRoute } from "@/lib/permissions";
import { useCurrentMembership } from "@/context/membership-context";

export function ClinicGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [pathname, setPathname] = useState("/dashboard");
  const { isLoading, isAuthenticated, role, memberships } = useCurrentMembership();

  useEffect(() => {
    setPathname(window.location.pathname);
  }, []);

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (memberships.length > 1 && !window.localStorage.getItem("df_active_clinic")) {
      router.replace("/select-clinic");
    }
    if (role && !canAccessRoute(pathname, role)) {
      router.replace("/dashboard");
    }
  }, [isLoading, isAuthenticated, memberships.length, pathname, role, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted">
        Loading clinic…
      </div>
    );
  }

  return children;
}