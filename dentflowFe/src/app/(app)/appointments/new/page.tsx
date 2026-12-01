"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ArrowLeft, CalendarPlus, Clock } from "lucide-react";
import { toast } from "sonner";
import { useCurrentMembership } from "@/context/membership-context";
import { appointmentsApi, patientsApi, teamApi } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { AppointmentStatus } from "@/types";

const COMMON_PROCEDURES = [
  "Routine check-up",
  "Dental cleaning",
  "Filling",
  "Root canal",
  "Crown fitting",
  "Consultation",
];

const DURATIONS = [15, 30, 45, 60, 90];

export default function NewAppointmentPage() {
  const { clinicId, role, user } = useCurrentMembership();
  const router = useRouter();
  const qc = useQueryClient();

  const [patientId, setPatientId] = useState("");
  const [doctorId, setDoctorId] = useState(
    role === "doctor" ? user?.id ?? "" : "",
  );
  const [procedure, setProcedure] = useState("");
  const [date, setDate] = useState(() => format(new Date(), "yyyy-MM-dd"));
  const [time, setTime] = useState("10:00");
  const [durationMin, setDurationMin] = useState(30);
  const [status, setStatus] = useState<AppointmentStatus>("confirmed");
  const [notes, setNotes] = useState("");

  const patients = useQuery({
    queryKey: ["patients", clinicId ?? "", "all"],
    queryFn: () => patientsApi.list({ page: 1, page_size: 100 }, clinicId!),
    enabled: Boolean(clinicId),
  });

  const team = useQuery({
    queryKey: queryKeys.team(clinicId ?? ""),
    queryFn: () => teamApi.list(clinicId!),
    enabled: Boolean(clinicId),
  });

  const doctors = (team.data ?? []).filter((m) => m.doctor_profile);
  const patientRows = patients.data?.data ?? [];

  const createMutation = useMutation({
    mutationFn: () => {
      const startsAt = new Date(`${date}T${time}:00`).toISOString();
      return appointmentsApi.create(
        {
          patient_id: patientId,
          doctor_user_id: doctorId,
          procedure: procedure.trim() || "Consultation",
          starts_at: startsAt,
          duration_min: durationMin,
          status,
          notes: notes.trim() || null,
        },
        clinicId!,
      );
    },
    onSuccess: () => {
      toast.success("Appointment scheduled");
      void qc.invalidateQueries({ queryKey: ["appointments"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      router.push("/appointments");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Could not schedule appointment");
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!patientId) {
      toast.error("Please select a patient");
      return;
    }
    if (!doctorId) {
      toast.error("Please select a doctor");
      return;
    }
    if (!date || !time) {
      toast.error("Please choose a date and time");
      return;
    }
    createMutation.mutate();
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-border bg-surface px-4 py-5 lg:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button asChild variant="outline" size="icon">
              <Link href="/appointments" aria-label="Back to appointments">
                <ArrowLeft className="size-4" />
              </Link>
            </Button>
            <div>
              <h1 className="font-heading text-xl font-semibold text-text">
                New appointment
              </h1>
              <p className="text-sm text-muted">
                Schedule a chair visit and assign a clinician
              </p>
            </div>
          </div>
          <Badge variant="secondary" className="gap-1.5">
            <CalendarPlus className="size-3.5" />
            Chair booking
          </Badge>
        </div>
      </header>

      <main className="flex flex-1 flex-col p-4 lg:p-6">
        <Card className="animate-fade-up w-full">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5 text-sm">
                <span className="block font-medium text-text">Patient *</span>
                <select
                  required
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-text focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
                >
                  <option value="">
                    {patients.isLoading
                      ? "Loading patients…"
                      : "Select a patient"}
                  </option>
                  {patientRows.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5 text-sm">
                <span className="block font-medium text-text">Doctor *</span>
                <select
                  required
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-text focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
                >
                  <option value="">
                    {team.isLoading ? "Loading doctors…" : "Select a doctor"}
                  </option>
                  {doctors.map((d) => (
                    <option key={d.user_id} value={d.user_id}>
                      Dr. {d.first_name} {d.last_name}
                      {d.doctor_profile?.specialty
                        ? ` · ${d.doctor_profile.specialty}`
                        : ""}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="space-y-2">
              <label className="block space-y-1.5 text-sm">
                <span className="block font-medium text-text">Procedure *</span>
                <input
                  required
                  type="text"
                  value={procedure}
                  onChange={(e) => setProcedure(e.target.value)}
                  placeholder="e.g. Dental cleaning, Root canal…"
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-text placeholder:text-muted focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
              </label>
              <div className="flex flex-wrap gap-1.5">
                {COMMON_PROCEDURES.map((proc) => (
                  <button
                    key={proc}
                    type="button"
                    onClick={() => setProcedure(proc)}
                    className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                      procedure === proc
                        ? "border-primary bg-primary-soft font-medium text-primary"
                        : "border-border bg-surface text-muted hover:border-primary/40 hover:text-text"
                    }`}
                  >
                    {proc}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block space-y-1.5 text-sm">
                <span className="block font-medium text-text">Date *</span>
                <input
                  required
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-text focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
              </label>

              <label className="block space-y-1.5 text-sm">
                <span className="block font-medium text-text">Start time *</span>
                <input
                  required
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-text focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
              </label>

              <label className="block space-y-1.5 text-sm">
                <span className="flex items-center gap-1 font-medium text-text">
                  <Clock className="size-3.5 text-muted" />
                  Duration
                </span>
                <select
                  value={durationMin}
                  onChange={(e) => setDurationMin(Number(e.target.value))}
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-text focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
                >
                  {DURATIONS.map((m) => (
                    <option key={m} value={m}>
                      {m} minutes
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5 text-sm">
                <span className="block font-medium text-text">
                  Initial status
                </span>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as AppointmentStatus)
                  }
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-text focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
                >
                  <option value="confirmed">Confirmed</option>
                  <option value="pending">Pending confirmation</option>
                </select>
              </label>
            </div>

            <label className="block space-y-1.5 text-sm">
              <span className="block font-medium text-text">Notes</span>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preparation notes, room preference, or clinical remarks…"
                className="w-full rounded-xl border border-border bg-background p-3 text-sm text-text placeholder:text-muted focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </label>

            <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                <CalendarPlus className="size-4" />
                {createMutation.isPending
                  ? "Scheduling…"
                  : "Schedule appointment"}
              </Button>
            </div>
          </form>
        </Card>
      </main>
    </div>
  );
}
