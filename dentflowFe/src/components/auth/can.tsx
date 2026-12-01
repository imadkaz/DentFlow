"use client";

import type { ReactNode } from "react";
import { canAccess, type PermissionArea } from "@/lib/permissions";
import { useCurrentMembership } from "@/context/membership-context";
import type { ClinicRole } from "@/types";

type CanProps = {
  role?: ClinicRole[];
  area?: PermissionArea;
  children: ReactNode;
  fallback?: ReactNode;
};

export function Can({ role, area, children, fallback = null }: CanProps) {
  const { role: currentRole } = useCurrentMembership();
  if (!currentRole) return fallback;

  if (role) {
    if (!role.includes(currentRole)) return fallback;
    return children;
  }

  if (area) {
    if (!canAccess(area, currentRole)) return fallback;
    return children;
  }

  return children;
}