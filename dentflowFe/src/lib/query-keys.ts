export const queryKeys = {
  me: ["me"] as const,
  dashboard: (clinicId: string, doctorId?: string) =>
    ["dashboard", clinicId, doctorId] as const,
  patients: (clinicId: string, params: Record<string, unknown>) =>
    ["patients", clinicId, params] as const,
  patient: (clinicId: string, id: string) => ["patient", clinicId, id] as const,
  appointments: (clinicId: string, doctorId?: string) =>
    ["appointments", clinicId, doctorId] as const,
  invoices: (clinicId: string, filters: Record<string, unknown>) =>
    ["invoices", clinicId, filters] as const,
  team: (clinicId: string) => ["team", clinicId] as const,
  clinic: (clinicId: string) => ["clinic", clinicId] as const,
  subscription: (clinicId: string) => ["subscription", clinicId] as const,
  teeth: (clinicId: string, patientId: string) =>
    ["teeth", clinicId, patientId] as const,
  treatmentPlans: (clinicId: string, patientId: string) =>
    ["treatment-plans", clinicId, patientId] as const,
};