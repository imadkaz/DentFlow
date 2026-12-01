import type {
  AppointmentStatus,
  ClinicRole,
  CurrencyCode,
  InvoiceStatus,
  PatientStatus,
  PaymentMethod,
  PlanSlug,
  SubscriptionStatus,
  ToothStatus,
  ToothSurface,
  TreatmentPlanStatus,
} from "./enums";

export type ID = string;

export type User = {
  id: ID;
  email: string;
  first_name: string;
  last_name: string;
  created_at: string;
};

export type Clinic = {
  id: ID;
  name: string;
  phone: string | null;
  email: string | null;
  logo_url: string | null;
  currency: CurrencyCode;
  created_at: string;
};

export type ClinicMembership = {
  id: ID;
  user_id: ID;
  clinic_id: ID;
  role: ClinicRole;
  joined_at: string;
};

export type Location = {
  id: ID;
  clinic_id: ID;
  name: string;
  address: string;
  city: string;
  state: string | null;
  zip: string | null;
  created_at: string;
};

export type DoctorProfile = {
  id: ID;
  user_id: ID;
  clinic_id: ID;
  license_no: string;
  specialty: string | null;
  phone: string | null;
  email: string | null;
};

export type StaffProfile = {
  id: ID;
  user_id: ID;
  clinic_id: ID;
  title: string;
};

export type Plan = {
  id: ID;
  slug: PlanSlug;
  name: string;
  price_cents: number;
  max_users: number;
  description: string;
};

export type Subscription = {
  id: ID;
  clinic_id: ID;
  plan_id: ID;
  status: SubscriptionStatus;
  trial_ends_at: string | null;
  current_period_start: string;
  current_period_end: string;
};

export type Patient = {
  id: ID;
  clinic_id: ID;
  name: string;
  initials: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  date_of_birth: string | null;
  status: PatientStatus;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
};

export type PatientListItem = Patient & {
  balance: string;
  last_visit: string | null;
  total_visits: number;
};

export type PatientDetail = PatientListItem & {
  medical_record: MedicalRecord | null;
  active_plan: TreatmentPlanSummary | null;
  next_appointment: Appointment | null;
};

export type MedicalRecord = {
  id: ID;
  patient_id: ID;
  allergies: string[];
  conditions: string[];
  medications: string[];
  blood_type: string | null;
  notes: string | null;
  updated_at: string;
};

export type ToothRecord = {
  id: ID;
  patient_id: ID;
  tooth_num: number;
  status: ToothStatus;
  surfaces: ToothSurface[];
  notes: string | null;
  recorded_at: string;
};

export type Appointment = {
  id: ID;
  clinic_id: ID;
  patient_id: ID;
  doctor_user_id: ID;
  procedure: string;
  starts_at: string;
  duration_min: number;
  status: AppointmentStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type AppointmentWithPatient = Appointment & {
  patient_name: string;
  doctor_name: string;
};

export type AppointmentNote = {
  id: ID;
  appointment_id: ID;
  author_user_id: ID;
  author_name: string;
  body: string;
  created_at: string;
};

export type TreatmentPlanStage = {
  id: ID;
  treatment_plan_id: ID;
  sequence: number;
  name: string;
  notes: string | null;
  completed_at: string | null;
};

export type TreatmentPlan = {
  id: ID;
  clinic_id: ID;
  patient_id: ID;
  doctor_user_id: ID;
  treatment_type: string;
  status: TreatmentPlanStatus;
  start_date: string;
  end_date: string | null;
  total_cost: string;
  paid_amount: string;
  created_at: string;
  updated_at: string;
};

export type TreatmentPlanSummary = TreatmentPlan & {
  stages: TreatmentPlanStage[];
  stages_completed: number;
  stages_total: number;
};

export type Invoice = {
  id: ID;
  clinic_id: ID;
  patient_id: ID;
  treatment_plan_id: ID;
  amount: string;
  due_date: string;
  status: InvoiceStatus;
  voided_at: string | null;
  created_at: string;
  paid_amount: string;
  remaining_amount: string;
};

export type InvoiceListItem = Invoice & {
  patient_name: string;
};

export type Payment = {
  id: ID;
  invoice_id: ID;
  amount: string;
  method: PaymentMethod;
  reference: string | null;
  paid_at: string;
  recorded_by_user_id: ID;
};

export type TeamMember = {
  membership_id: ID;
  user_id: ID;
  email: string;
  first_name: string;
  last_name: string;
  role: ClinicRole;
  joined_at: string;
  doctor_profile: DoctorProfile | null;
  staff_profile: StaffProfile | null;
};

export type DashboardSummary = {
  today_appointments: number;
  collected_today: string;
  outstanding_balance: string;
  patients_with_balance: number;
  overdue_invoices: number;
  today_schedule: AppointmentWithPatient[];
  recent_payments: (Payment & { patient_name: string; invoice_id: ID })[];
};

export type MeResponse = {
  user: User;
  memberships: (ClinicMembership & { clinic: Clinic })[];
};

export type Paginated<T> = {
  data: T[];
  page: number;
  page_size: number;
  total: number;
};