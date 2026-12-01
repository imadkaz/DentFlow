import { patientsData } from "@/app/data/patientsData";
import { addMoney, compareMoney, fromCents, subtractMoney, toCents } from "@/lib/money";
import type {
  Appointment,
  AppointmentNote,
  AppointmentStatus,
  Clinic,
  ClinicMembership,
  DoctorProfile,
  Invoice,
  InvoiceStatus,
  Location,
  MedicalRecord,
  MeResponse,
  Patient,
  PatientListItem,
  Payment,
  Plan,
  StaffProfile,
  Subscription,
  TeamMember,
  ToothRecord,
  TreatmentPlan,
  TreatmentPlanStage,
  User,
} from "@/types";
import { nextId } from "./ids";

export type MockSession = {
  userId: string;
  clinicId: string;
};

type Store = {
  users: User[];
  clinics: Clinic[];
  memberships: ClinicMembership[];
  locations: Location[];
  doctors: DoctorProfile[];
  staff: StaffProfile[];
  plans: Plan[];
  subscriptions: Subscription[];
  patients: Patient[];
  patientBalances: Map<string, string>;
  patientVisits: Map<string, number>;
  patientLastVisit: Map<string, string | null>;
  medicalRecords: MedicalRecord[];
  teeth: ToothRecord[];
  appointments: Appointment[];
  appointmentNotes: AppointmentNote[];
  treatmentPlans: TreatmentPlan[];
  stages: TreatmentPlanStage[];
  invoices: Invoice[];
  payments: Payment[];
  sessions: Map<string, MockSession>;
};

function nowIso() {
  return new Date().toISOString();
}

function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

function deriveInvoiceStatus(
  amount: string,
  paid: string,
  due: string,
  voided: boolean,
): InvoiceStatus {
  if (voided) return "void";
  const remaining = subtractMoney(amount, paid);
  if (compareMoney(remaining, "0.00") <= 0) return "paid";
  if (compareMoney(paid, "0.00") > 0) {
    if (due < todayDate()) return "overdue";
    return "partial";
  }
  if (due < todayDate()) return "overdue";
  return "unpaid";
}

function enrichInvoice(inv: Invoice): Invoice {
  const paid = inv.paid_amount;
  const remaining = subtractMoney(inv.amount, paid);
  const status = deriveInvoiceStatus(
    inv.amount,
    paid,
    inv.due_date,
    inv.voided_at !== null,
  );
  return {
    ...inv,
    paid_amount: paid,
    remaining_amount: compareMoney(remaining, "0.00") < 0 ? "0.00" : remaining,
    status,
  };
}

function seedStore(): Store {
  const owner: User = {
    id: "usr_owner",
    email: "dr.smith@brightsmile.demo",
    first_name: "Alex",
    last_name: "Smith",
    created_at: nowIso(),
  };
  const admin: User = {
    id: "usr_admin",
    email: "admin@brightsmile.demo",
    first_name: "Jamie",
    last_name: "Lee",
    created_at: nowIso(),
  };
  const doctor: User = {
    id: "usr_doctor",
    email: "dr.park@brightsmile.demo",
    first_name: "Riley",
    last_name: "Park",
    created_at: nowIso(),
  };
  const receptionist: User = {
    id: "usr_recep",
    email: "front@brightsmile.demo",
    first_name: "Sam",
    last_name: "Nguyen",
    created_at: nowIso(),
  };

  const clinic: Clinic = {
    id: "cln_001",
    name: "Bright Smile Dental",
    phone: "+1 555-2000",
    email: "hello@brightsmile.demo",
    logo_url: null,
    currency: "USD",
    created_at: nowIso(),
  };

  const clinic2: Clinic = {
    id: "cln_002",
    name: "Harbor Dental Co-op",
    phone: "+1 555-3000",
    email: "info@harbor.demo",
    logo_url: null,
    currency: "USD",
    created_at: nowIso(),
  };

  const memberships: ClinicMembership[] = [
    {
      id: "mem_1",
      user_id: owner.id,
      clinic_id: clinic.id,
      role: "owner",
      joined_at: "2024-01-01",
    },
    {
      id: "mem_2",
      user_id: admin.id,
      clinic_id: clinic.id,
      role: "admin",
      joined_at: "2024-02-01",
    },
    {
      id: "mem_3",
      user_id: doctor.id,
      clinic_id: clinic.id,
      role: "doctor",
      joined_at: "2024-03-01",
    },
    {
      id: "mem_4",
      user_id: receptionist.id,
      clinic_id: clinic.id,
      role: "receptionist",
      joined_at: "2024-04-01",
    },
    {
      id: "mem_5",
      user_id: owner.id,
      clinic_id: clinic2.id,
      role: "owner",
      joined_at: "2025-01-01",
    },
  ];

  const locations: Location[] = [
    {
      id: "loc_1",
      clinic_id: clinic.id,
      name: "Main office",
      address: "100 Commerce Blvd",
      city: "Austin",
      state: "TX",
      zip: "78701",
      created_at: nowIso(),
    },
  ];

  const doctors: DoctorProfile[] = [
    {
      id: "doc_1",
      user_id: owner.id,
      clinic_id: clinic.id,
      license_no: "TX-DDS-44821",
      specialty: "General dentistry",
      phone: owner.email,
      email: owner.email,
    },
    {
      id: "doc_2",
      user_id: doctor.id,
      clinic_id: clinic.id,
      license_no: "TX-DDS-99201",
      specialty: "Endodontics",
      phone: null,
      email: doctor.email,
    },
  ];

  const staffProfiles: StaffProfile[] = [
    {
      id: "stf_1",
      user_id: receptionist.id,
      clinic_id: clinic.id,
      title: "Receptionist",
    },
    {
      id: "stf_2",
      user_id: admin.id,
      clinic_id: clinic.id,
      title: "Office manager",
    },
  ];

  const plans: Plan[] = [
    {
      id: "plan_free",
      slug: "free",
      name: "Free",
      price_cents: 0,
      max_users: 3,
      description: "For solo practitioners getting started",
    },
    {
      id: "plan_pro",
      slug: "pro",
      name: "Pro",
      price_cents: 7900,
      max_users: 15,
      description: "Growing clinics with full team access",
    },
    {
      id: "plan_enterprise",
      slug: "enterprise",
      name: "Enterprise",
      price_cents: 19900,
      max_users: 100,
      description: "Multi-location groups",
    },
  ];

  const trialEnd = new Date();
  trialEnd.setDate(trialEnd.getDate() + 12);

  const subscriptions: Subscription[] = [
    {
      id: "sub_1",
      clinic_id: clinic.id,
      plan_id: plans[1].id,
      status: "trialing",
      trial_ends_at: trialEnd.toISOString(),
      current_period_start: nowIso(),
      current_period_end: trialEnd.toISOString(),
    },
    {
      id: "sub_2",
      clinic_id: clinic2.id,
      plan_id: plans[0].id,
      status: "active",
      trial_ends_at: null,
      current_period_start: nowIso(),
      current_period_end: nowIso(),
    },
  ];

  const patients: Patient[] = patientsData.map((p) => ({
    id: p.id,
    clinic_id: clinic.id,
    name: p.name,
    initials: p.initials,
    email: p.email,
    phone: p.phone,
    address: p.address,
    date_of_birth: p.date_of_birth,
    status: p.status,
    deleted_at: null,
    created_at: nowIso(),
    updated_at: nowIso(),
  }));

  const patientBalances = new Map(
    patientsData.map((p) => [p.id, p.balance] as const),
  );
  const patientVisits = new Map(
    patientsData.map((p) => [p.id, p.total_visits] as const),
  );
  const patientLastVisit = new Map(
    patientsData.map((p) => [p.id, p.last_visit] as const),
  );

  const medicalRecords: MedicalRecord[] = patients.map((p, i) => ({
    id: `med_${p.id}`,
    patient_id: p.id,
    allergies: i === 0 ? ["Penicillin", "Latex"] : [],
    conditions: i === 2 ? ["Hypertension"] : [],
    medications: [],
    blood_type: i === 0 ? "O+" : null,
    notes: null,
    updated_at: nowIso(),
  }));

  const teeth: ToothRecord[] = [];

  const t = new Date();
  t.setHours(9, 30, 0, 0);
  const appointments: Appointment[] = [
    {
      id: "apt_1",
      clinic_id: clinic.id,
      patient_id: "pat_001",
      doctor_user_id: owner.id,
      procedure: "Hygiene",
      starts_at: t.toISOString(),
      duration_min: 30,
      status: "confirmed",
      notes: "Booking note: prefers morning slots",
      created_at: nowIso(),
      updated_at: nowIso(),
    },
    {
      id: "apt_2",
      clinic_id: clinic.id,
      patient_id: "pat_002",
      doctor_user_id: doctor.id,
      procedure: "Consultation",
      starts_at: new Date(t.getTime() + 45 * 60000).toISOString(),
      duration_min: 45,
      status: "pending",
      notes: null,
      created_at: nowIso(),
      updated_at: nowIso(),
    },
  ];

  const appointmentNotes: AppointmentNote[] = [
    {
      id: "an_1",
      appointment_id: "apt_1",
      author_user_id: receptionist.id,
      author_name: "Sam Nguyen",
      body: "Patient checked in — updating insurance card.",
      created_at: nowIso(),
    },
  ];

  const treatmentPlans: TreatmentPlan[] = [
    {
      id: "tp_1",
      clinic_id: clinic.id,
      patient_id: "pat_003",
      doctor_user_id: doctor.id,
      treatment_type: "Full mouth rehabilitation",
      status: "active",
      start_date: "2025-10-01",
      end_date: null,
      total_cost: "4500.00",
      paid_amount: "800.00",
      created_at: nowIso(),
      updated_at: nowIso(),
    },
  ];

  const stages: TreatmentPlanStage[] = [
    {
      id: "stg_1",
      treatment_plan_id: "tp_1",
      sequence: 1,
      name: "Initial assessment",
      notes: null,
      completed_at: "2025-10-01",
    },
    {
      id: "stg_2",
      treatment_plan_id: "tp_1",
      sequence: 2,
      name: "Periodontal therapy",
      notes: null,
      completed_at: null,
    },
    {
      id: "stg_3",
      treatment_plan_id: "tp_1",
      sequence: 3,
      name: "Crown prep",
      notes: null,
      completed_at: null,
    },
  ];

  const invoices: Invoice[] = [
    enrichInvoice({
      id: "inv_1",
      clinic_id: clinic.id,
      patient_id: "pat_003",
      treatment_plan_id: "tp_1",
      amount: "1500.00",
      due_date: "2025-11-15",
      status: "unpaid",
      voided_at: null,
      created_at: nowIso(),
      paid_amount: "500.00",
      remaining_amount: "1000.00",
    }),
    enrichInvoice({
      id: "inv_2",
      clinic_id: clinic.id,
      patient_id: "pat_001",
      treatment_plan_id: "tp_1",
      amount: "240.00",
      due_date: todayDate(),
      status: "unpaid",
      voided_at: null,
      created_at: nowIso(),
      paid_amount: "0.00",
      remaining_amount: "240.00",
    }),
  ];

  const payments: Payment[] = [
    {
      id: "pay_1",
      invoice_id: "inv_1",
      amount: "500.00",
      method: "card",
      reference: "AUTH-4492",
      paid_at: nowIso(),
      recorded_by_user_id: receptionist.id,
    },
  ];

  return {
    users: [owner, admin, doctor, receptionist],
    clinics: [clinic, clinic2],
    memberships,
    locations,
    doctors,
    staff: staffProfiles,
    plans,
    subscriptions,
    patients,
    patientBalances,
    patientVisits,
    patientLastVisit,
    medicalRecords,
    teeth,
    appointments,
    appointmentNotes,
    treatmentPlans,
    stages,
    invoices,
    payments,
    sessions: new Map(),
  };
}

declare global {
  // eslint-disable-next-line no-var
  var __dentflowStore: Store | undefined;
}

export function getStore(): Store {
  if (!globalThis.__dentflowStore) {
    globalThis.__dentflowStore = seedStore();
  }
  return globalThis.__dentflowStore;
}

export const mockStore = {
  getSession(token: string | null): MockSession | null {
    if (!token) return null;
    return getStore().sessions.get(token) ?? null;
  },

  login(email: string, password: string): { token: string; me: MeResponse } | null {
    const store = getStore();
    const user = store.users.find((u) => u.email === email);
    if (!user || password.length < 1) return null;
    const token = nextId("tok");
    const firstMembership = store.memberships.find((m) => m.user_id === user.id);
    if (!firstMembership) return null;
    store.sessions.set(token, {
      userId: user.id,
      clinicId: firstMembership.clinic_id,
    });
    return { token, me: mockStore.getMe(user.id) };
  },

  logout(token: string) {
    getStore().sessions.delete(token);
  },

  setActiveClinic(token: string, clinicId: string) {
    const session = getStore().sessions.get(token);
    if (!session) return;
    session.clinicId = clinicId;
  },

  getMe(userId: string): MeResponse {
    const store = getStore();
    const user = store.users.find((u) => u.id === userId);
    if (!user) throw new Error("User not found");
    const memberships = store.memberships
      .filter((m) => m.user_id === userId)
      .map((m) => ({
        ...m,
        clinic: store.clinics.find((c) => c.id === m.clinic_id)!,
      }));
    return { user, memberships };
  },

  getContext(token: string | null) {
    const store = getStore();
    const session = mockStore.getSession(token);
    if (!session) return null;
    const user = store.users.find((u) => u.id === session.userId)!;
    const clinic = store.clinics.find((c) => c.id === session.clinicId)!;
    const membership = store.memberships.find(
      (m) => m.user_id === session.userId && m.clinic_id === session.clinicId,
    )!;
    return { user, clinic, membership, session };
  },

  listPatients(clinicId: string): PatientListItem[] {
    const store = getStore();
    return store.patients
      .filter((p) => p.clinic_id === clinicId && !p.deleted_at)
      .map((p) => ({
        ...p,
        balance: store.patientBalances.get(p.id) ?? "0.00",
        last_visit: store.patientLastVisit.get(p.id) ?? null,
        total_visits: store.patientVisits.get(p.id) ?? 0,
      }));
  },

  getPatient(clinicId: string, id: string) {
    const store = getStore();
    const p = store.patients.find(
      (x) => x.id === id && x.clinic_id === clinicId && !x.deleted_at,
    );
    if (!p) return null;
    const active = store.treatmentPlans.find(
      (tp) => tp.patient_id === id && tp.status === "active",
    );
    const nextApt = store.appointments
      .filter((a) => a.patient_id === id && a.starts_at > nowIso())
      .sort((a, b) => a.starts_at.localeCompare(b.starts_at))[0];
    const med =
      store.medicalRecords.find((m) => m.patient_id === id) ?? null;
    return {
      ...p,
      balance: store.patientBalances.get(p.id) ?? "0.00",
      last_visit: store.patientLastVisit.get(p.id) ?? null,
      total_visits: store.patientVisits.get(p.id) ?? 0,
      medical_record: med,
      active_plan: active
        ? mockStore.summarizePlan(active.id)
        : null,
      next_appointment: nextApt ?? null,
    };
  },

  summarizePlan(planId: string) {
    const store = getStore();
    const plan = store.treatmentPlans.find((p) => p.id === planId);
    if (!plan) return null;
    const planStages = store.stages
      .filter((s) => s.treatment_plan_id === planId)
      .sort((a, b) => a.sequence - b.sequence);
    const done = planStages.filter((s) => s.completed_at).length;
    return {
      ...plan,
      stages: planStages,
      stages_completed: done,
      stages_total: planStages.length,
    };
  },

  upsertPatient(clinicId: string, data: Partial<Patient> & { name?: string }) {
    const store = getStore();
    if (data.id) {
      const idx = store.patients.findIndex((p) => p.id === data.id);
      if (idx === -1) throw new Error("Not found");
      const patch = { ...data };
      delete (patch as { id?: string }).id;
      store.patients[idx] = {
        ...store.patients[idx],
        ...patch,
        updated_at: nowIso(),
      } as Patient;
      return mockStore.getPatient(clinicId, data.id);
    }
    if (!data.name) throw new Error("Name required");
    const id = nextId("pat");
    const row: Patient = {
      id,
      clinic_id: clinicId,
      name: data.name,
      initials: data.initials ?? data.name.slice(0, 2).toUpperCase(),
      email: data.email ?? null,
      phone: data.phone ?? null,
      address: data.address ?? null,
      date_of_birth: data.date_of_birth ?? null,
      status: data.status ?? "new",
      deleted_at: null,
      created_at: nowIso(),
      updated_at: nowIso(),
    };
    store.patients.push(row);
    store.patientBalances.set(id, "0.00");
    store.patientVisits.set(id, 0);
    store.patientLastVisit.set(id, null);
    store.medicalRecords.push({
      id: nextId("med"),
      patient_id: id,
      allergies: [],
      conditions: [],
      medications: [],
      blood_type: null,
      notes: null,
      updated_at: nowIso(),
    });
    return mockStore.getPatient(clinicId, id);
  },

  archivePatient(clinicId: string, id: string) {
    const store = getStore();
    const p = store.patients.find((x) => x.id === id && x.clinic_id === clinicId);
    if (!p) return false;
    p.deleted_at = nowIso();
    return true;
  },

  getMedicalRecord(patientId: string) {
    return getStore().medicalRecords.find((m) => m.patient_id === patientId) ?? null;
  },

  saveMedicalRecord(patientId: string, patch: Partial<MedicalRecord>) {
    const store = getStore();
    const idx = store.medicalRecords.findIndex((m) => m.patient_id === patientId);
    if (idx === -1) return null;
    store.medicalRecords[idx] = {
      ...store.medicalRecords[idx],
      ...patch,
      updated_at: nowIso(),
    };
    return store.medicalRecords[idx];
  },

  listTeeth(patientId: string) {
    return getStore().teeth.filter((t) => t.patient_id === patientId);
  },

  upsertTooth(patientId: string, toothNum: number, patch: Partial<ToothRecord>) {
    const store = getStore();
    const idx = store.teeth.findIndex(
      (t) => t.patient_id === patientId && t.tooth_num === toothNum,
    );
    if (idx >= 0) {
      store.teeth[idx] = { ...store.teeth[idx], ...patch, recorded_at: nowIso() };
      return store.teeth[idx];
    }
    const row: ToothRecord = {
      id: nextId("tooth"),
      patient_id: patientId,
      tooth_num: toothNum,
      status: patch.status ?? "healthy",
      surfaces: patch.surfaces ?? [],
      notes: patch.notes ?? null,
      recorded_at: nowIso(),
    };
    store.teeth.push(row);
    return row;
  },

  listAppointments(clinicId: string, doctorId?: string) {
    return getStore().appointments.filter(
      (a) => a.clinic_id === clinicId && (!doctorId || a.doctor_user_id === doctorId),
    );
  },

  saveAppointment(
    clinicId: string,
    data: Partial<Appointment> & {
      patient_id?: string;
      doctor_user_id?: string;
      starts_at?: string;
    },
  ) {
    const store = getStore();
    if (data.id) {
      const idx = store.appointments.findIndex((a) => a.id === data.id);
      if (idx === -1) throw new Error("Not found");
      const conflict = mockStore.findConflict(
        clinicId,
        data.doctor_user_id ?? store.appointments[idx].doctor_user_id,
        data.starts_at ?? store.appointments[idx].starts_at,
        data.duration_min ?? store.appointments[idx].duration_min,
        data.id,
      );
      if (conflict) {
        const err = new Error("Conflict") as Error & { status: number };
        err.status = 409;
        throw err;
      }
      store.appointments[idx] = {
        ...store.appointments[idx],
        ...data,
        updated_at: nowIso(),
      } as Appointment;
      return store.appointments[idx];
    }
    if (!data.patient_id || !data.doctor_user_id || !data.starts_at) {
      throw new Error("Missing required appointment fields");
    }
    const conflict = mockStore.findConflict(
      clinicId,
      data.doctor_user_id,
      data.starts_at,
      data.duration_min ?? 30,
    );
    if (conflict) {
      const err = new Error("Conflict") as Error & { status: number };
      err.status = 409;
      throw err;
    }
    const row: Appointment = {
      id: nextId("apt"),
      clinic_id: clinicId,
      patient_id: data.patient_id,
      doctor_user_id: data.doctor_user_id,
      procedure: data.procedure ?? "Visit",
      starts_at: data.starts_at,
      duration_min: data.duration_min ?? 30,
      status: (data.status as AppointmentStatus) ?? "pending",
      notes: data.notes ?? null,
      created_at: nowIso(),
      updated_at: nowIso(),
    };
    store.appointments.push(row);
    return row;
  },

  findConflict(
    clinicId: string,
    doctorId: string,
    startsAt: string,
    durationMin: number,
    excludeId?: string,
  ) {
    const start = new Date(startsAt).getTime();
    const end = start + durationMin * 60000;
    return getStore().appointments.find((a) => {
      if (a.clinic_id !== clinicId) return false;
      if (a.doctor_user_id !== doctorId) return false;
      if (excludeId && a.id === excludeId) return false;
      if (a.status !== "confirmed" && a.status !== "in_progress") return false;
      const aStart = new Date(a.starts_at).getTime();
      const aEnd = aStart + a.duration_min * 60000;
      return start < aEnd && end > aStart;
    });
  },

  nextFreeSlot(clinicId: string, doctorId: string, fromIso: string, durationMin: number) {
    let cursor = new Date(fromIso).getTime();
    for (let i = 0; i < 48; i++) {
      const iso = new Date(cursor).toISOString();
      if (!mockStore.findConflict(clinicId, doctorId, iso, durationMin)) return iso;
      cursor += 30 * 60000;
    }
    return null;
  },

  listAppointmentNotes(appointmentId: string) {
    return getStore().appointmentNotes.filter((n) => n.appointment_id === appointmentId);
  },

  addAppointmentNote(appointmentId: string, author: User, body: string) {
    const row: AppointmentNote = {
      id: nextId("an"),
      appointment_id: appointmentId,
      author_user_id: author.id,
      author_name: `${author.first_name} ${author.last_name}`,
      body,
      created_at: nowIso(),
    };
    getStore().appointmentNotes.push(row);
    return row;
  },

  listPlans(clinicId: string, patientId: string) {
    return getStore().treatmentPlans.filter(
      (p) => p.clinic_id === clinicId && p.patient_id === patientId,
    );
  },

  saveTreatmentPlan(clinicId: string, data: Partial<TreatmentPlan> & { patient_id: string }) {
    const store = getStore();
    if (data.status === "active") {
      const existing = store.treatmentPlans.find(
        (p) => p.patient_id === data.patient_id && p.status === "active" && p.id !== data.id,
      );
      if (existing) {
        const err = new Error("Active plan exists") as Error & { status: number };
        err.status = 409;
        throw err;
      }
    }
    if (data.id) {
      const idx = store.treatmentPlans.findIndex((p) => p.id === data.id);
      store.treatmentPlans[idx] = {
        ...store.treatmentPlans[idx],
        ...data,
        updated_at: nowIso(),
      } as TreatmentPlan;
      return store.treatmentPlans[idx];
    }
    const id = nextId("tp");
    const row: TreatmentPlan = {
      id,
      clinic_id: clinicId,
      patient_id: data.patient_id,
      doctor_user_id: data.doctor_user_id ?? store.doctors[0]?.user_id ?? "",
      treatment_type: data.treatment_type ?? "General",
      status: data.status ?? "pending",
      start_date: data.start_date ?? todayDate(),
      end_date: data.end_date ?? null,
      total_cost: data.total_cost ?? "0.00",
      paid_amount: data.paid_amount ?? "0.00",
      created_at: nowIso(),
      updated_at: nowIso(),
    };
    store.treatmentPlans.push(row);
    return row;
  },

  listInvoices(clinicId: string, patientId?: string) {
    return getStore()
      .invoices.filter(
        (i) => i.clinic_id === clinicId && (!patientId || i.patient_id === patientId),
      )
      .map(enrichInvoice);
  },

  recordPayment(invoiceId: string, amount: string, method: Payment["method"], reference: string | null, userId: string) {
    const store = getStore();
    const idx = store.invoices.findIndex((i) => i.id === invoiceId);
    if (idx === -1) throw new Error("Invoice not found");
    const inv = enrichInvoice(store.invoices[idx]);
    if (inv.status === "void") throw new Error("Invoice void");
    if (compareMoney(amount, inv.remaining_amount) > 0) {
      const err = new Error("Amount exceeds balance") as Error & { status: number };
      err.status = 400;
      throw err;
    }
    const payment: Payment = {
      id: nextId("pay"),
      invoice_id: invoiceId,
      amount,
      method,
      reference,
      paid_at: nowIso(),
      recorded_by_user_id: userId,
    };
    store.payments.push(payment);
    const newPaid = addMoney(inv.paid_amount, amount);
    store.invoices[idx] = enrichInvoice({
      ...inv,
      paid_amount: newPaid,
    });
    const patientId = inv.patient_id;
    const bal = store.patientBalances.get(patientId) ?? "0.00";
    store.patientBalances.set(patientId, subtractMoney(bal, amount));
    const tp = store.treatmentPlans.find((p) => p.id === inv.treatment_plan_id);
    if (tp) tp.paid_amount = addMoney(tp.paid_amount, amount);
    return { payment, invoice: store.invoices[idx] };
  },

  listTeam(clinicId: string): TeamMember[] {
    const store = getStore();
    return store.memberships
      .filter((m) => m.clinic_id === clinicId)
      .map((m) => {
        const user = store.users.find((u) => u.id === m.user_id)!;
        return {
          membership_id: m.id,
          user_id: user.id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          role: m.role,
          joined_at: m.joined_at,
          doctor_profile:
            store.doctors.find((d) => d.user_id === user.id && d.clinic_id === clinicId) ??
            null,
          staff_profile:
            store.staff.find((s) => s.user_id === user.id && s.clinic_id === clinicId) ?? null,
        };
      });
  },

  getSubscription(clinicId: string) {
    const store = getStore();
    const sub = store.subscriptions.find((s) => s.clinic_id === clinicId);
    const plan = sub ? store.plans.find((p) => p.id === sub.plan_id) : null;
    return { subscription: sub, plan };
  },

  getPlans() {
    return getStore().plans;
  },

  dashboardSummary(clinicId: string, doctorUserId?: string) {
    const store = getStore();
    const dayStart = new Date();
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date();
    dayEnd.setHours(23, 59, 59, 999);
    const apts = store.appointments.filter((a) => {
      if (a.clinic_id !== clinicId) return false;
      const t = new Date(a.starts_at).getTime();
      if (t < dayStart.getTime() || t > dayEnd.getTime()) return false;
      if (doctorUserId && a.doctor_user_id !== doctorUserId) return false;
      return true;
    });
    const todayPayments = store.payments.filter((p) => {
      const inv = store.invoices.find((i) => i.id === p.invoice_id);
      return inv?.clinic_id === clinicId && p.paid_at.slice(0, 10) === todayDate();
    });
    const collected = todayPayments.reduce(
      (acc, p) => addMoney(acc, p.amount),
      "0.00",
    );
    let outstanding = "0.00";
    let patientsWithBalance = 0;
    store.patientBalances.forEach((bal, pid) => {
      const patient = store.patients.find((p) => p.id === pid && p.clinic_id === clinicId);
      if (!patient) return;
      if (compareMoney(bal, "0.00") > 0) {
        patientsWithBalance += 1;
        outstanding = addMoney(outstanding, bal);
      }
    });
    const overdue = store.invoices.filter(
      (i) => i.clinic_id === clinicId && enrichInvoice(i).status === "overdue",
    ).length;
    const schedule = apts.map((a) => {
      const patient = store.patients.find((p) => p.id === a.patient_id);
      const doctor = store.users.find((u) => u.id === a.doctor_user_id);
      return {
        ...a,
        patient_name: patient?.name ?? "—",
        doctor_name: doctor ? `${doctor.first_name} ${doctor.last_name}` : "—",
      };
    });
    const recent = [...store.payments]
      .filter((p) => {
        const inv = store.invoices.find((i) => i.id === p.invoice_id);
        return inv?.clinic_id === clinicId;
      })
      .slice(-5)
      .reverse()
      .map((p) => {
        const inv = store.invoices.find((i) => i.id === p.invoice_id)!;
        const patient = store.patients.find((pt) => pt.id === inv.patient_id);
        return { ...p, patient_name: patient?.name ?? "—", invoice_id: inv.id };
      });
    return {
      today_appointments: apts.length,
      collected_today: collected,
      outstanding_balance: outstanding,
      patients_with_balance: patientsWithBalance,
      overdue_invoices: overdue,
      today_schedule: schedule,
      recent_payments: recent,
    };
  },

  recomputePatientBalanceFromInvoices(patientId: string) {
    const store = getStore();
    const invs = store.invoices.filter((i) => i.patient_id === patientId);
    let remaining = "0.00";
    for (const inv of invs) {
      const e = enrichInvoice(inv);
      if (e.status !== "void" && e.status !== "paid") {
        remaining = addMoney(remaining, e.remaining_amount);
      }
    }
    store.patientBalances.set(patientId, remaining);
  },
};

export function invoicePaidTotal(invoiceId: string): string {
  const store = getStore();
  return store.payments
    .filter((p) => p.invoice_id === invoiceId)
    .reduce((acc, p) => addMoney(acc, p.amount), "0.00");
}

export function syncInvoicePaidAmounts() {
  const store = getStore();
  store.invoices = store.invoices.map((inv) =>
    enrichInvoice({
      ...inv,
      paid_amount: invoicePaidTotal(inv.id),
    }),
  );
}
