import type { ClinicRole } from "@/types";

export type PermissionArea =
  | "dashboard"
  | "patients"
  | "patients_edit"
  | "medical_record_edit"
  | "dental_chart_view"
  | "treatment_plans"
  | "treatment_plans_edit"
  | "appointments"
  | "appointments_own"
  | "invoices"
  | "payments_record"
  | "team"
  | "locations"
  | "subscription"
  | "settings";

const MATRIX: Record<PermissionArea, ClinicRole[]> = {
  dashboard: ["owner", "admin", "doctor", "receptionist"],
  patients: ["owner", "admin", "doctor", "receptionist"],
  patients_edit: ["owner", "admin", "doctor", "receptionist"],
  medical_record_edit: ["owner", "doctor"],
  dental_chart_view: ["owner", "admin", "doctor", "receptionist"],
  treatment_plans: ["owner", "admin", "doctor", "receptionist"],
  treatment_plans_edit: ["owner", "doctor"],
  appointments: ["owner", "admin", "doctor", "receptionist"],
  appointments_own: ["doctor"],
  invoices: ["owner", "admin", "doctor", "receptionist"],
  payments_record: ["owner", "admin", "receptionist"],
  team: ["owner", "admin"],
  locations: ["owner", "admin"],
  subscription: ["owner"],
  settings: ["owner", "admin", "doctor", "receptionist"],
};

export function canAccess(area: PermissionArea, role: ClinicRole): boolean {
  return MATRIX[area].includes(role);
}

export function canAccessRoute(pathname: string, role: ClinicRole): boolean {
  if (pathname.startsWith("/team")) return canAccess("team", role);
  if (pathname.startsWith("/settings/subscription"))
    return canAccess("subscription", role);
  if (pathname.startsWith("/settings/locations"))
    return canAccess("locations", role);
  return true;
}

export const NAV_ITEMS: {
  href: string;
  label: string;
  area: PermissionArea;
}[] = [
  { href: "/dashboard", label: "Dashboard", area: "dashboard" },
  { href: "/appointments", label: "Appointments", area: "appointments" },
  { href: "/patients", label: "Patients", area: "patients" },
  {
    href: "/treatment-plans",
    label: "Treatment plans",
    area: "treatment_plans",
  },
  { href: "/billing", label: "Billing", area: "invoices" },
  { href: "/team", label: "Team", area: "team" },
  { href: "/settings", label: "Settings", area: "settings" },
];