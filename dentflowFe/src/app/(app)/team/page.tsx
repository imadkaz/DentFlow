"use client";

import { useQuery } from "@tanstack/react-query";
import { Can } from "@/components/auth/can";
import { StateMessage } from "@/components/ui/state-message";
import { useCurrentMembership } from "@/context/membership-context";
import { teamApi } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { clinicApi } from "@/lib/api";

export default function TeamPage() {
  const { clinicId } = useCurrentMembership();

  const team = useQuery({
    queryKey: queryKeys.team(clinicId ?? ""),
    queryFn: () => teamApi.list(clinicId!),
    enabled: Boolean(clinicId),
  });

  const subscription = useQuery({
    queryKey: queryKeys.subscription(clinicId ?? ""),
    queryFn: () => clinicApi.subscription(clinicId!),
    enabled: Boolean(clinicId),
  });

  return (
    <Can
      area="team"
      fallback={
        <StateMessage
          variant="empty"
          title="Team management is for owners and admins"
          className="m-6"
        />
      }
    >
      <>
        <header className="border-b border-border bg-surface px-4 py-5 lg:px-6">
          <h1 className="text-xl font-semibold">Team</h1>
          <p className="text-sm text-muted">
            {team.data?.length ?? 0} / {subscription.data?.plan?.max_users ?? "—"} seats
          </p>
        </header>
        <main className="p-4 lg:p-6">
          {team.isLoading ? (
            <StateMessage variant="loading" title="Loading team…" />
          ) : (
            <ul className="divide-y divide-border rounded-2xl border border-border bg-surface">
              {(team.data ?? []).map((m) => (
                <li key={m.membership_id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                  <span className="font-medium">
                    {m.first_name} {m.last_name}
                  </span>
                  <span className="capitalize text-muted">{m.role}</span>
                  <span className="text-xs text-muted">
                    {m.doctor_profile?.license_no ?? m.staff_profile?.title ?? "—"}
                  </span>
                  <span className="text-xs text-muted">Joined {m.joined_at}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-xs text-muted max-w-[65ch]">
            Adding doctors and staff is mocked (POST /api/team returns 501). Upgrade prompt appears when
            seat limit is reached.
          </p>
        </main>
      </>
    </Can>
  );
}