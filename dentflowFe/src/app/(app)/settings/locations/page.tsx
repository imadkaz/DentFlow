"use client";

import { useQuery } from "@tanstack/react-query";
import { Can } from "@/components/auth/can";
import { StateMessage } from "@/components/ui/state-message";
import { useCurrentMembership } from "@/context/membership-context";
import { clinicApi } from "@/lib/api";

export default function LocationsPage() {
  const { clinicId } = useCurrentMembership();

  const locations = useQuery({
    queryKey: ["locations", clinicId],
    queryFn: () => clinicApi.locations(clinicId!),
    enabled: Boolean(clinicId),
  });

  return (
    <Can area="locations" fallback={<StateMessage variant="empty" title="Admins only" className="m-6" />}>
      <div className="p-4 lg:p-6">
        <h1 className="text-xl font-semibold">Locations</h1>
        <ul className="mt-4 space-y-2">
          {(locations.data ?? []).map((loc) => (
            <li key={loc.id} className="rounded-xl border border-border bg-surface px-4 py-3 text-sm">
              <p className="font-medium">{loc.name}</p>
              <p className="text-muted">
                {loc.address}, {loc.city} {loc.state ?? ""} {loc.zip ?? ""}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </Can>
  );
}