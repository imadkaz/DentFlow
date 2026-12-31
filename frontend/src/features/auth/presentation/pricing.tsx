'use client';

import { useQuery } from '@tanstack/react-query';
import { Check } from 'lucide-react';
import Link from 'next/link';
import { Card, CardBody } from '@/shared/components/ui/card';
import { ErrorState, Spinner } from '@/shared/components/ui/states';
import { formatCents } from '@/shared/utils/format';
import { authRepository } from '../infrastructure/auth.repository';
import type { Plan } from '../domain/types';

function features(plan: Plan): string[] {
  return [
    plan.maxUsers === null ? 'Unlimited team members' : `Up to ${plan.maxUsers} team members`,
    plan.maxClinics === null ? 'Unlimited clinics' : `${plan.maxClinics} ${plan.maxClinics === 1 ? 'clinic' : 'clinics'}`,
    'Patients, appointments and records',
    'Treatment plans and billing',
  ];
}

/** Prices come from the API so the landing page can never disagree with the backend. */
export function Pricing() {
  const plans = useQuery({ queryKey: ['plans'], queryFn: () => authRepository.plans(), staleTime: 5 * 60_000 });

  if (plans.isLoading) return <Spinner label="Loading plans" />;
  if (plans.error) return <ErrorState error={plans.error} onRetry={() => plans.refetch()} />;

  return (
    <div className="grid gap-5 md:grid-cols-3">
      {plans.data?.map((plan) => {
        const highlight = plan.name.toLowerCase() === 'pro';
        return (
          <Card key={plan.id} className={highlight ? 'border-brand ring-2 ring-brand/20' : undefined}>
            <CardBody className="flex h-full flex-col">
              {highlight && (
                <span className="mb-3 inline-block self-start rounded-full bg-brand px-2.5 py-0.5 text-xs font-medium text-white">
                  14-day free trial
                </span>
              )}
              <h3 className="text-lg font-semibold capitalize">{plan.name}</h3>
              <p className="mt-2">
                <span className="font-[family-name:var(--font-display)] text-4xl">
                  {formatCents(plan.priceCents)}
                </span>
                {plan.priceCents > 0 && (
                  <span className="text-sm text-muted"> / {plan.billingCycle === 'monthly' ? 'month' : 'year'}</span>
                )}
              </p>
              <ul className="my-5 flex-1 space-y-2 text-sm">
                {features(plan).map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className={
                  highlight
                    ? 'inline-flex h-10 items-center justify-center rounded-xl bg-brand text-sm font-medium text-white hover:bg-brand-strong'
                    : 'inline-flex h-10 items-center justify-center rounded-xl border border-line text-sm font-medium hover:bg-soft'
                }
              >
                Get started
              </Link>
            </CardBody>
          </Card>
        );
      })}
    </div>
  );
}
