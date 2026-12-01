"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useCurrentMembership } from "@/context/membership-context";
import { billingApi } from "@/lib/api";
import { formatMoney } from "@/lib/money";
import { queryKeys } from "@/lib/query-keys";
import { StateMessage } from "@/components/ui/state-message";
import { StatusPill } from "@/components/ui/status-pill";
import { INVOICE_STATUSES } from "@/types";

export default function BillingPage() {
  const { clinicId, clinic } = useCurrentMembership();
  const [status, setStatus] = useState("");
  const currency = clinic?.currency ?? "USD";

  const invoices = useQuery({
    queryKey: queryKeys.invoices(clinicId ?? "", { status }),
    queryFn: () => billingApi.listInvoices(clinicId!, { status: status || undefined }),
    enabled: Boolean(clinicId),
  });

  return (
    <>
      <header className="border-b border-border bg-surface px-4 py-5 lg:px-6">
        <h1 className="text-xl font-semibold">Billing</h1>
        <p className="text-sm text-muted">Clinic-wide invoices — overdue first</p>
      </header>
      <main className="space-y-4 p-4 lg:p-6">
        <select
          className="h-10 rounded-xl border border-border bg-background px-3 text-sm"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by invoice status"
        >
          <option value="">All statuses</option>
          {INVOICE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        {invoices.isLoading ? (
          <StateMessage variant="loading" title="Loading invoices…" />
        ) : invoices.isError ? (
          <StateMessage variant="error" title="Could not load billing" />
        ) : (invoices.data ?? []).length === 0 ? (
          <StateMessage variant="empty" title="No invoices" />
        ) : (
          <ul className="space-y-2">
            {(invoices.data ?? []).map((inv) => (
              <li
                key={inv.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface px-4 py-3 text-sm"
              >
                <span className="font-medium">{inv.patient_name}</span>
                <span className="text-muted">Due {inv.due_date}</span>
                <span className="font-medium">
                  {formatMoney(inv.remaining_amount, currency)}
                </span>
                <StatusPill status={inv.status} />
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}