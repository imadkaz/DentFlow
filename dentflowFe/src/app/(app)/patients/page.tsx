"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useCurrentMembership } from "@/context/membership-context";
import { patientsApi } from "@/lib/api";
import { formatMoney } from "@/lib/money";
import { queryKeys } from "@/lib/query-keys";
import { Button } from "@/components/ui/button";
import { StateMessage } from "@/components/ui/state-message";
import { StatusPill } from "@/components/ui/status-pill";
import { PATIENT_STATUSES } from "@/types";

export default function PatientsPage() {
  const { clinicId, clinic } = useCurrentMembership();
  const router = useRouter();
  const search = useSearchParams();
  const [q, setQ] = useState(search.get("q") ?? "");
  const [status, setStatus] = useState(search.get("status") ?? "");
  const [sort, setSort] = useState(search.get("sort") ?? "name");
  const [page, setPage] = useState(1);

  const params = useMemo(
    () => ({ q, status, sort, page, page_size: 10 }),
    [q, status, sort, page],
  );

  const list = useQuery({
    queryKey: queryKeys.patients(clinicId ?? "", params),
    queryFn: () => patientsApi.list(params, clinicId!),
    enabled: Boolean(clinicId),
  });

  const currency = clinic?.currency ?? "USD";

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-surface px-4 py-5 lg:px-6">
        <div>
          <h1 className="text-xl font-semibold">Patients</h1>
          <p className="text-sm text-muted">Search, filter, and manage records</p>
        </div>
        <Button asChild>
          <Link href="/patients/new">Add patient</Link>
        </Button>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 lg:p-6">
        <div className="flex flex-wrap gap-3">
          <input
            className="h-10 min-w-[220px] flex-1 rounded-xl border border-border bg-background px-3 text-sm"
            placeholder="Name, phone, or email"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            aria-label="Search patients"
          />
          <select
            className="h-10 rounded-xl border border-border bg-background px-3 text-sm"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            {PATIENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            className="h-10 rounded-xl border border-border bg-background px-3 text-sm"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort patients"
          >
            <option value="name">Name</option>
            <option value="last_visit">Last visit</option>
            <option value="balance">Balance</option>
          </select>
        </div>

        {list.isLoading ? (
          <StateMessage variant="loading" title="Loading patients…" />
        ) : list.isError ? (
          <StateMessage variant="error" title="Could not load patients" />
        ) : list.data?.data.length === 0 ? (
          <StateMessage variant="empty" title="No patients found" description="Try another search or add a patient." />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)]">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-border text-xs text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Patient</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">Last visit</th>
                  <th className="px-4 py-3 font-medium">Visits</th>
                  <th className="px-4 py-3 font-medium">Balance</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {list.data?.data.map((p) => (
                  <tr
                    key={p.id}
                    className="border-t border-border hover:bg-background cursor-pointer"
                    onClick={() => router.push(`/patients/${p.id}`)}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary">
                          {p.initials}
                        </span>
                        <span className="font-medium">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted">{p.phone ?? "—"}</td>
                    <td className="px-4 py-3 text-muted">{p.last_visit ?? "—"}</td>
                    <td className="px-4 py-3">{p.total_visits}</td>
                    <td className="px-4 py-3 font-medium">{formatMoney(p.balance, currency)}</td>
                    <td className="px-4 py-3">
                      <StatusPill status={p.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {list.data && list.data.total > list.data.page_size ? (
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <span className="text-sm text-muted">
              Page {page} of {Math.ceil(list.data.total / list.data.page_size)}
            </span>
            <Button
              variant="secondary"
              disabled={page * list.data.page_size >= list.data.total}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        ) : null}
      </main>
    </>
  );
}