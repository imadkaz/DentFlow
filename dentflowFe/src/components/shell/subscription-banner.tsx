"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { differenceInDays, parseISO } from "date-fns";
import { Can } from "@/components/auth/can";
import { useCurrentMembership } from "@/context/membership-context";
import { clinicApi } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

export function SubscriptionBanner() {
  const { clinicId } = useCurrentMembership();
  const { data } = useQuery({
    queryKey: queryKeys.subscription(clinicId ?? ""),
    queryFn: () => clinicApi.subscription(clinicId!),
    enabled: Boolean(clinicId),
  });

  const sub = data?.subscription;
  if (!sub) return null;

  if (sub.status === "past_due") {
    return (
      <Can area="subscription">
        <div
          className="border-b border-warning/30 bg-warning-soft px-4 py-2 text-sm text-warning-text"
          role="status"
        >
          Subscription payment is past due.{" "}
          <Link href="/settings/subscription" className="font-medium text-accent-text">
            Update billing
          </Link>
        </div>
      </Can>
    );
  }

  if (sub.status === "trialing" && sub.trial_ends_at) {
    const days = differenceInDays(parseISO(sub.trial_ends_at), new Date());
    return (
      <Can area="subscription">
        <div className="border-b border-border bg-primary-soft px-4 py-2 text-sm text-text">
          Pro trial — {Math.max(days, 0)} days left.{" "}
          <Link href="/settings/subscription">Choose a plan</Link>
        </div>
      </Can>
    );
  }

  return null;
}