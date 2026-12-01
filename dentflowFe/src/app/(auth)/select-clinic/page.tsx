"use client";

import { MembershipProvider, useCurrentMembership } from "@/context/membership-context";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

function SelectClinicInner() {
  const router = useRouter();
  const { memberships, setClinicId, isLoading } = useCurrentMembership();

  if (isLoading) {
    return (
      <p className="flex min-h-screen items-center justify-center text-sm text-muted">
        Loading…
      </p>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-surface p-8">
        <h1 className="font-heading text-xl font-semibold">Choose a clinic</h1>
        <p className="mt-1 text-sm text-muted">Your account belongs to multiple clinics.</p>
        <ul className="mt-6 space-y-3">
          {memberships.map((m) => (
            <li key={m.id}>
              <Button
                variant="secondary"
                className="h-auto w-full justify-between py-3"
                onClick={async () => {
                  await setClinicId(m.clinic_id);
                  router.replace("/dashboard");
                }}
              >
                <span>{m.clinic.name}</span>
                <span className="text-xs capitalize text-muted">{m.role}</span>
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function SelectClinicPage() {
  return (
    <MembershipProvider>
      <SelectClinicInner />
    </MembershipProvider>
  );
}