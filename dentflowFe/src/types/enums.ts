export const CLINIC_ROLES = ["owner", "admin", "doctor", "receptionist"] as const;
export type ClinicRole = (typeof CLINIC_ROLES)[number];

export const PATIENT_STATUSES = ["new", "active", "inactive"] as const;
export type PatientStatus = (typeof PATIENT_STATUSES)[number];

export const APPOINTMENT_STATUSES = [
  "pending",
  "confirmed",
  "in_progress",
  "completed",
  "cancelled",
] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export const TOOTH_STATUSES = [
  "healthy",
  "treatment_needed",
  "in_treatment",
  "completed",
  "missing",
  "extracted",
] as const;
export type ToothStatus = (typeof TOOTH_STATUSES)[number];

export const TOOTH_SURFACES = [
  "mesial",
  "distal",
  "buccal",
  "lingual",
  "occlusal",
  "incisal",
] as const;
export type ToothSurface = (typeof TOOTH_SURFACES)[number];

export const TREATMENT_PLAN_STATUSES = [
  "pending",
  "active",
  "completed",
  "cancelled",
] as const;
export type TreatmentPlanStatus = (typeof TREATMENT_PLAN_STATUSES)[number];

export const INVOICE_STATUSES = [
  "unpaid",
  "partial",
  "paid",
  "overdue",
  "void",
] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export const PAYMENT_METHODS = [
  "cash",
  "card",
  "insurance",
  "bank_transfer",
  "other",
] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const SUBSCRIPTION_STATUSES = [
  "trialing",
  "active",
  "past_due",
  "canceled",
  "incomplete",
] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export const PLAN_SLUGS = ["free", "pro", "enterprise"] as const;
export type PlanSlug = (typeof PLAN_SLUGS)[number];

export const CURRENCIES = ["USD", "EUR", "ILS", "GBP"] as const;
export type CurrencyCode = (typeof CURRENCIES)[number];