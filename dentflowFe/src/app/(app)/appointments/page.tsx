"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useCurrentMembership } from "@/context/membership-context";
import { appointmentsApi, teamApi } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { Button } from "@/components/ui/button";
import { StateMessage } from "@/components/ui/state-message";
import { StatusPill } from "@/components/ui/status-pill";
import type { AppointmentStatus } from "@/types";

export default function AppointmentsPage() {
  const { clinicId, role, user } = useCurrentMembership();
  const [doctorFilter, setDoctorFilter] = useState(
    role === "doctor" ? user?.id ?? "" : "",
  );
  const qc = useQueryClient();

  const team = useQuery({
    queryKey: queryKeys.team(clinicId ?? ""),
    queryFn: () => teamApi.list(clinicId!),
    enabled: Boolean(clinicId),
  });

  const doctors = (team.data ?? []).filter((m) => m.doctor_profile);

  const list = useQuery({
    queryKey: queryKeys.appointments(clinicId ?? "", doctorFilter || undefined),
    queryFn: () => appointmentsApi.list(clinicId!, doctorFilter || undefined),
    enabled: Boolean(clinicId),
  });

  const grouped = useMemo(() => {
    const map = new Map<string, NonNullable<typeof list.data>>();
    (list.data ?? []).forEach((a) => {
      const day = a.starts_at.slice(0, 10);
      const bucket = map.get(day) ?? [];
      bucket.push(a);
      map.set(day, bucket);
    });
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [list.data]);

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) =>
      appointmentsApi.update(id, { status }, clinicId!),
    onSuccess: () => {
      toast.success("Appointment updated");
      void qc.invalidateQueries({ queryKey: queryKeys.appointments(clinicId!) });
    },
    onError: () => toast.error("Update failed — check for scheduling conflicts"),
  });

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-4 py-5 lg:px-6">
        <div>
          <h1 className="text-xl font-semibold">Appointments</h1>
          <p className="text-sm text-muted">Day / week columns on desktop; list on mobile</p>
        </div>
        <Button asChild>
          <Link
            href="/appointments/new"
            className="text-white no-underline hover:no-underline"
          >
            New appointment
          </Link>
        </Button>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 lg:p-6">
        <label className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">Filter doctor</span>
          <select
            className="h-10 rounded-xl border border-border bg-background px-3"
            value={doctorFilter}
            onChange={(e) => setDoctorFilter(e.target.value)}
            aria-label="Filter by doctor"
          >
            <option value="">All doctors</option>
            {doctors.map((d) => (
              <option key={d.user_id} value={d.user_id}>
                {d.first_name} {d.last_name}
              </option>
            ))}
          </select>
        </label>

        {list.isLoading ? (
          <StateMessage variant="loading" title="Loading appointments…" />
        ) : list.isError ? (
          <StateMessage variant="error" title="Could not load appointments" />
        ) : grouped.length === 0 ? (
          <StateMessage variant="empty" title="No appointments scheduled" />
        ) : (
          <div className="space-y-6">
            {grouped.map(([day, rows]) => (
              <section key={day}>
                <h2 className="mb-2 text-sm font-semibold text-muted">
                  {format(new Date(day), "EEEE, MMM d")}
                </h2>
                <ul className="space-y-2">
                  {rows?.map((a) => (
                    <li
                      key={a.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface px-4 py-3 text-sm"
                    >
                      <span>
                        <span className="font-mono text-xs text-muted">
                          {format(new Date(a.starts_at), "HH:mm")}
                        </span>{" "}
                        {a.patient_name} · {a.procedure}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted">{a.doctor_name}</span>
                        <StatusPill status={a.status} />
                        {a.status === "pending" ? (
                          <Button
                            variant="ghost"
                            className="h-8 px-2 text-xs"
                            onClick={() =>
                              updateStatus.mutate({ id: a.id, status: "confirmed" })
                            }
                          >
                            Confirm
                          </Button>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </main>
    </>
  );
}