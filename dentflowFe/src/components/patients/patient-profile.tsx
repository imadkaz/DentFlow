"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Can } from "@/components/auth/can";
import { DentalChart } from "@/components/patients/dental-chart";
import { Button } from "@/components/ui/button";
import { StateMessage } from "@/components/ui/state-message";
import { StatusPill } from "@/components/ui/status-pill";
import { useCurrentMembership } from "@/context/membership-context";
import {
  appointmentsApi,
  billingApi,
  patientsApi,
  treatmentPlansApi,
} from "@/lib/api";
import { formatMoney } from "@/lib/money";
import { queryKeys } from "@/lib/query-keys";
import type { CurrencyCode, PatientDetail } from "@/types";

const TABS = ["overview", "medical", "dental", "appointments", "plans", "billing"] as const;
type Tab = (typeof TABS)[number];

export function PatientProfile({ patientId }: { patientId: string }) {
  const { clinicId, clinic, role } = useCurrentMembership();
  const [tab, setTab] = useState<Tab>("overview");
  const qc = useQueryClient();

  const patient = useQuery({
    queryKey: queryKeys.patient(clinicId ?? "", patientId),
    queryFn: () => patientsApi.get(patientId, clinicId!),
    enabled: Boolean(clinicId),
  });

  const appointments = useQuery({
    queryKey: queryKeys.appointments(clinicId ?? ""),
    queryFn: () => appointmentsApi.list(clinicId!),
    enabled: Boolean(clinicId) && tab === "appointments",
    select: (rows) => rows.filter((a) => a.patient_id === patientId),
  });

  const plans = useQuery({
    queryKey: queryKeys.treatmentPlans(clinicId ?? "", patientId),
    queryFn: () => treatmentPlansApi.list(patientId, clinicId!),
    enabled: Boolean(clinicId) && tab === "plans",
  });

  const invoices = useQuery({
    queryKey: ["patient-invoices", clinicId, patientId],
    queryFn: () => billingApi.listPatientInvoices(patientId, clinicId!),
    enabled: Boolean(clinicId) && tab === "billing",
  });

  const archive = useMutation({
    mutationFn: () => patientsApi.archive(patientId, clinicId!),
    onSuccess: () => {
      toast.success("Patient archived");
      void qc.invalidateQueries({ queryKey: ["patients"] });
    },
    onError: () => toast.error("Could not archive patient"),
  });

  if (patient.isLoading) return <StateMessage variant="loading" title="Loading patient…" />;
  if (patient.isError || !patient.data) {
    return <StateMessage variant="error" title="Patient not found" />;
  }

  const p = patient.data;
  const currency = (clinic?.currency ?? "USD") as CurrencyCode;
  const allergies = p.medical_record?.allergies ?? [];

  return (
    <>
      <header className="border-b border-border bg-surface px-4 py-5 lg:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <PatientIdentity p={p} allergies={allergies} currency={currency} />
          <Button asChild variant="secondary">
            <Link href={`/patients/${p.id}/edit`}>Edit</Link>
          </Button>
        </div>
        <nav className="mt-4 flex flex-wrap gap-2" aria-label="Patient sections">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              className={`rounded-xl px-3 py-1.5 text-sm capitalize ${
                tab === t
                  ? "bg-primary text-white"
                  : "border border-border bg-background text-text"
              }`}
              onClick={() => setTab(t)}
            >
              {t === "plans" ? "Treatment plans" : t}
            </button>
          ))}
        </nav>
      </header>
      <main className="p-4 lg:p-6">
        <TabPanels
          tab={tab}
          p={p}
          currency={currency}
          patientId={patientId}
          role={role}
          appointments={appointments.data ?? []}
          plans={plans.data ?? []}
          invoices={invoices.data ?? []}
        />
        <div className="mt-8 border-t border-border pt-4">
          <Button variant="danger" onClick={() => archive.mutate()}>
            Archive patient
          </Button>
          <p className="mt-2 max-w-[65ch] text-xs text-muted">
            Archiving hides the patient from lists. Clinical records are kept.
          </p>
        </div>
      </main>
    </>
  );
}

function PatientIdentity({
  p,
  allergies,
  currency,
}: {
  p: PatientDetail;
  allergies: string[];
  currency: CurrencyCode;
}) {
  return (
    <div className="flex flex-wrap items-start gap-4">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-primary-soft text-lg font-semibold text-primary">
        {p.initials}
      </span>
      <div>
        <h1 className="text-xl font-semibold">{p.name}</h1>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <StatusPill status={p.status} />
          <span className="text-sm text-muted">
            Balance {formatMoney(p.balance, currency)}
          </span>
        </div>
        {allergies.length > 0 ? (
          <p className="mt-2 rounded-lg bg-warning-soft px-2 py-1 text-xs font-medium text-warning-text">
            Allergy alert: {allergies.join(", ")}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function TabPanels({
  tab,
  p,
  currency,
  patientId,
  role,
  appointments,
  plans,
  invoices,
}: {
  tab: Tab;
  p: PatientDetail;
  currency: CurrencyCode;
  patientId: string;
  role: string | null;
  appointments: { id: string; starts_at: string; procedure: string; status: string }[];
  plans: { id: string; treatment_type: string; status: string; stages_completed: number; stages_total: number }[];
  invoices: { id: string; due_date: string; remaining_amount: string; status: string }[];
}) {
  if (tab === "overview") {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="text-sm font-semibold text-muted">Contact</h2>
          <p className="mt-2 text-sm">{p.phone ?? "—"}</p>
          <p className="text-sm text-muted">{p.email ?? "—"}</p>
        </section>
        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="text-sm font-semibold text-muted">Summary</h2>
          <p className="mt-2 text-sm">Last visit: {p.last_visit ?? "—"}</p>
          <p className="text-sm">Visits: {p.total_visits}</p>
        </section>
      </div>
    );
  }
  if (tab === "medical") {
    return (
      <Can area="medical_record_edit" fallback={<StateMessage variant="empty" title="View only" />}>
        <MedicalRecordView patientId={patientId} record={p.medical_record} />
      </Can>
    );
  }
  if (tab === "dental") {
    return (
      <DentalChart
        patientId={patientId}
        canEdit={role === "owner" || role === "doctor"}
      />
    );
  }
  if (tab === "appointments") {
    return (
      <ul className="space-y-2">
        {appointments.map((a) => (
          <li
            key={a.id}
            className="flex items-center justify-between rounded-xl border border-border px-4 py-3 text-sm"
          >
            <span>
              {new Date(a.starts_at).toLocaleString()} — {a.procedure}
            </span>
            <StatusPill status={a.status} />
          </li>
        ))}
        {appointments.length === 0 ? <StateMessage variant="empty" title="No appointments" /> : null}
      </ul>
    );
  }
  if (tab === "plans") {
    return (
      <PlansList plans={plans} />
    );
  }
  return (
    <ul className="space-y-2">
      {invoices.map((inv) => (
        <li
          key={inv.id}
          className="flex items-center justify-between rounded-xl border border-border px-4 py-3 text-sm"
        >
          <span>Due {inv.due_date}</span>
          <span className="font-medium">{formatMoney(inv.remaining_amount, currency)}</span>
          <StatusPill status={inv.status} />
        </li>
      ))}
    </ul>
  );
}

function MedicalRecordView({
  patientId,
  record,
}: {
  patientId: string;
  record: PatientDetail["medical_record"];
}) {
  if (!record) return <StateMessage variant="empty" title="No medical record" />;
  return (
    <div className="space-y-3 text-sm">
      <p>
        <strong>Allergies:</strong> {record.allergies.join(", ") || "—"}
      </p>
      <p>
        <strong>Conditions:</strong> {record.conditions.join(", ") || "—"}
      </p>
      <p>
        <strong>Medications:</strong> {record.medications.join(", ") || "—"}
      </p>
      <p>
        <strong>Blood type:</strong> {record.blood_type ?? "—"}
      </p>
      <Button asChild variant="secondary">
        <Link href={`/patients/${patientId}/medical`}>Edit medical record</Link>
      </Button>
    </div>
  );
}

function PlansList({
  plans,
}: {
  plans: { id: string; treatment_type: string; status: string; stages_completed: number; stages_total: number }[];
}) {
  if (plans.length === 0) return <StateMessage variant="empty" title="No treatment plans" />;
  return (
    <div className="space-y-3">
      {plans.map((plan) => (
        <article key={plan.id} className="rounded-xl border border-border p-4">
          <div className="flex items-center justify-between">
            <h3 className="font-medium">{plan.treatment_type}</h3>
            <StatusPill status={plan.status} />
          </div>
          <p className="mt-2 text-sm text-muted">
            {plan.stages_completed}/{plan.stages_total} stages complete
          </p>
        </article>
      ))}
    </div>
  );
}