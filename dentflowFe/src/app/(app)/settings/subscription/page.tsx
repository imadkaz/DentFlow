"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Can } from "@/components/auth/can";
import { Button } from "@/components/ui/button";
import { StateMessage } from "@/components/ui/state-message";
import { useCurrentMembership } from "@/context/membership-context";
import { clinicApi } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

export default function SubscriptionSettingsPage() {
  const { clinicId } = useCurrentMembership();
  const qc = useQueryClient();

  const sub = useQuery({
    queryKey: queryKeys.subscription(clinicId ?? ""),
    queryFn: () => clinicApi.subscription(clinicId!),
    enabled: Boolean(clinicId),
  });

  const plans = useQuery({
    queryKey: ["plans"],
    queryFn: () => clinicApi.plans(),
  });

  const change = useMutation({
    mutationFn: (planId: string) => clinicApi.updateSubscription({ plan_id: planId }, clinicId!),
    onSuccess: () => {
      toast.success("Plan updated");
      void qc.invalidateQueries({ queryKey: queryKeys.subscription(clinicId!) });
    },
    onError: () => toast.error("Could not change plan"),
  });

  return (
    <Can
      area="subscription"
      fallback={
        <StateMessage variant="empty" title="Only the clinic owner can manage subscription" className="m-6" />
      }
    >
      <div className="p-4 lg:p-6">
        <h1 className="text-xl font-semibold">Subscription</h1>
        {sub.data?.subscription ? (
          <p className="mt-2 text-sm text-muted capitalize">
            Status: {sub.data.subscription.status} · current plan {sub.data.plan?.name}
          </p>
        ) : null}
        <PlanGrid
          plans={plans.data ?? []}
          currentId={sub.data?.plan?.id}
          onSelect={(id: string) => change.mutate(id)}
        />
      </div>
    </Can>
  );
}

function PlanGrid({
  plans,
  currentId,
  onSelect,
}: {
  plans: { id: string; name: string; price_cents: number; max_users: number; description: string }[];
  currentId?: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-3">
      {plans.map((plan) => (
        <article
          key={plan.id}
          className={`rounded-2xl border p-5 ${
            currentId === plan.id ? "border-accent bg-primary-soft" : "border-border bg-surface"
          }`}
        >
          <h2 className="font-heading font-semibold">{plan.name}</h2>
          <p className="mt-1 text-2xl font-semibold">${(plan.price_cents / 100).toFixed(0)}</p>
          <p className="text-xs text-muted">Up to {plan.max_users} users</p>
          <p className="mt-2 text-sm text-muted">{plan.description}</p>
          <Button
            className="mt-4 w-full"
            variant={currentId === plan.id ? "secondary" : "primary"}
            disabled={currentId === plan.id}
            onClick={() => onSelect(plan.id)}
          >
            {currentId === plan.id ? "Current plan" : "Select"}
          </Button>
        </article>
      ))}
    </div>
  );
}