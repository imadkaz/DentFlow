'use client';

import { useAuth } from '@/features/auth/presentation/auth-provider';

const MS_PER_DAY = 86_400_000;

export function trialDaysLeft(periodEnd: string, now: Date = new Date()): number {
  return Math.max(0, Math.ceil((new Date(periodEnd).getTime() - now.getTime()) / MS_PER_DAY));
}

/** Tells the owner why buttons are disabled (402) and how long the trial lasts. */
export function SubscriptionBanner() {
  const { me, writable } = useAuth();
  const sub = me?.subscription;

  if (!writable) {
    return (
      <div role="alert" className="border-b border-bad/20 bg-bad-soft px-4 py-2.5 text-center text-sm text-bad">
        {sub?.status === 'trialing'
          ? 'Your free trial has ended.'
          : 'Your subscription is not active.'}{' '}
        You can still view your data, but changes are disabled until the plan is renewed.
      </div>
    );
  }
  if (sub?.status === 'trialing') {
    const days = trialDaysLeft(sub.currentPeriodEnd);
    return (
      <div className="border-b border-amber/30 bg-amber-soft px-4 py-2 text-center text-sm text-warn">
        Free trial: {days} {days === 1 ? 'day' : 'days'} left.
      </div>
    );
  }
  return null;
}
