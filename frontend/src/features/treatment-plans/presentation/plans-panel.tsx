'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Circle, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/features/auth/presentation/auth-provider';
import { useCan } from '@/features/auth/presentation/can';
import { useDoctors } from '@/features/doctors/presentation/hooks';
import { Badge, humanize } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card, CardBody } from '@/shared/components/ui/card';
import { SelectField, TextField } from '@/shared/components/ui/field';
import { Modal } from '@/shared/components/ui/modal';
import { EmptyState, ErrorState, FormError, Spinner } from '@/shared/components/ui/states';
import { dateOnly, formatAmount, formatDate } from '@/shared/utils/format';
import {
  PLAN_STATUSES,
  nextOpenStage,
  nextSequence,
  planFormSchema,
  planProgress,
  planStatusTone,
  stageFormSchema,
  type PlanFormOutput,
  type PlanFormValues,
  type StageFormValues,
  type TreatmentPlan,
} from '../domain/plan';
import {
  useAddStage,
  useCompleteStage,
  useDeletePlan,
  usePlans,
  useRemoveStage,
  useSavePlan,
  useStages,
} from './hooks';

export function PlansPanel({ patientId, currency }: { patientId: string; currency: string }) {
  const plans = usePlans(patientId);
  const { writable } = useAuth();
  const canWrite = useCan('clinical.write') && writable;
  const [editing, setEditing] = useState<TreatmentPlan | 'new' | null>(null);

  if (plans.isLoading) return <Spinner />;
  if (plans.error) return <ErrorState error={plans.error} onRetry={() => plans.refetch()} />;

  return (
    <div className="space-y-4">
      {canWrite && (
        <div className="flex justify-end">
          <Button onClick={() => setEditing('new')}>
            <Plus className="size-4" /> New plan
          </Button>
        </div>
      )}
      {plans.data?.length === 0 ? (
        <Card>
          <EmptyState title="No treatment plans" description="Create a plan to track stages and costs." />
        </Card>
      ) : (
        plans.data?.map((p) => (
          <PlanCard key={p.id} plan={p} patientId={patientId} currency={currency} canWrite={canWrite} onEdit={() => setEditing(p)} />
        ))
      )}
      <Modal open={editing !== null} title={editing === 'new' ? 'New treatment plan' : 'Edit treatment plan'} onClose={() => setEditing(null)}>
        {editing && (
          <PlanForm
            patientId={patientId}
            plan={editing === 'new' ? undefined : editing}
            onDone={() => setEditing(null)}
          />
        )}
      </Modal>
    </div>
  );
}

function PlanCard({
  plan,
  patientId,
  currency,
  canWrite,
  onEdit,
}: {
  plan: TreatmentPlan;
  patientId: string;
  currency: string;
  canWrite: boolean;
  onEdit(): void;
}) {
  const stages = useStages(plan.id);
  const doctors = useDoctors();
  const complete = useCompleteStage(plan.id);
  const removeStage = useRemoveStage(plan.id);
  const removePlan = useDeletePlan(patientId);
  const [adding, setAdding] = useState(false);
  const list = stages.data ?? [];
  const next = nextOpenStage(list);
  const progress = planProgress(list);

  return (
    <Card>
      <CardBody className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold">{plan.treatmentType}</h3>
              <Badge tone={planStatusTone[plan.status]}>{humanize(plan.status)}</Badge>
            </div>
            <p className="mt-1 text-sm text-muted">
              {doctors.data?.find((d) => d.id === plan.doctorId)?.name ?? '…'} · {formatDate(plan.startDate)}
              {plan.endDate && ` → ${formatDate(plan.endDate)}`}
            </p>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold">{formatAmount(plan.totalCost, currency)}</p>
            <p className="text-xs text-muted">estimated total</p>
          </div>
        </div>

        <div>
          <div className="mb-1 flex justify-between text-xs text-muted">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-soft" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <FormError error={complete.error ?? removeStage.error ?? removePlan.error} />
        {stages.isLoading ? (
          <Spinner />
        ) : (
          <ol className="space-y-2">
            {[...list]
              .sort((a, b) => a.sequence - b.sequence)
              .map((s) => (
                <li key={s.id} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2">
                  {s.completed ? <Check className="size-4 text-ok" aria-label="Completed" /> : <Circle className="size-4 text-muted" aria-label="Open" />}
                  <div className="min-w-0 flex-1">
                    <p className={s.completed ? 'text-sm text-muted line-through' : 'text-sm font-medium'}>
                      {s.sequence}. {s.name}
                    </p>
                    {s.notes && <p className="truncate text-xs text-muted">{s.notes}</p>}
                  </div>
                  {s.completedAt && <span className="text-xs text-muted">{formatDate(dateOnly(s.completedAt))}</span>}
                  {canWrite && !s.completed && s.id === next?.id && (
                    <Button size="sm" variant="secondary" loading={complete.isPending} onClick={() => complete.mutate(s.id)}>
                      Mark done
                    </Button>
                  )}
                  {canWrite && !s.completed && (
                    <button
                      type="button"
                      aria-label={`Remove stage ${s.name}`}
                      className="rounded p-1 text-muted hover:text-bad"
                      onClick={() => removeStage.mutate(s.id)}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </li>
              ))}
            {list.length === 0 && <li className="text-sm text-muted">No stages yet.</li>}
          </ol>
        )}

        {canWrite && (
          <div className="flex flex-wrap gap-2 border-t border-line pt-3">
            <Button size="sm" variant="secondary" onClick={() => setAdding(true)}>
              <Plus className="size-4" /> Add stage
            </Button>
            <Button size="sm" variant="ghost" onClick={onEdit}>
              <Pencil className="size-4" /> Edit plan
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                if (window.confirm('Delete this plan and its stages?')) removePlan.mutate(plan.id);
              }}
            >
              <Trash2 className="size-4 text-bad" /> Delete
            </Button>
          </div>
        )}
      </CardBody>
      <Modal open={adding} title="Add stage" onClose={() => setAdding(false)}>
        {adding && <StageForm planId={plan.id} sequence={nextSequence(list)} onDone={() => setAdding(false)} />}
      </Modal>
    </Card>
  );
}

function PlanForm({ patientId, plan, onDone }: { patientId: string; plan?: TreatmentPlan; onDone(): void }) {
  const doctors = useDoctors();
  const save = useSavePlan(patientId, plan?.id);
  const [error, setError] = useState<unknown>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PlanFormValues, unknown, PlanFormOutput>({
    resolver: zodResolver(planFormSchema),
    defaultValues: {
      doctorId: plan?.doctorId ?? '',
      treatmentType: plan?.treatmentType ?? '',
      startDate: plan ? dateOnly(plan.startDate) : '',
      endDate: plan?.endDate ? dateOnly(plan.endDate) : '',
      totalCost: plan?.totalCost ?? 0,
      status: plan?.status ?? 'pending',
    },
  });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async (v) => {
        setError(null);
        try {
          await save.mutateAsync({
            doctorId: v.doctorId,
            treatmentType: v.treatmentType,
            startDate: v.startDate,
            ...(v.endDate ? { endDate: v.endDate } : {}),
            totalCost: v.totalCost,
            status: v.status,
          });
          onDone();
        } catch (e) {
          setError(e); // e.g. 409 "only one active plan per patient"
        }
      })}
    >
      <FormError error={error} />
      <TextField label="Treatment" placeholder="e.g. Orthodontics" error={errors.treatmentType?.message} {...register('treatmentType')} />
      <SelectField label="Doctor" error={errors.doctorId?.message} {...register('doctorId')}>
        <option value="">Select a doctor…</option>
        {doctors.data?.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
      </SelectField>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Start date" type="date" error={errors.startDate?.message} {...register('startDate')} />
        <TextField label="End date" type="date" error={errors.endDate?.message} {...register('endDate')} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Total cost" type="number" min={0} step="0.01" error={errors.totalCost?.message} {...register('totalCost')} />
        <SelectField label="Status" error={errors.status?.message} {...register('status')}>
          {PLAN_STATUSES.map((s) => (
            <option key={s} value={s}>
              {humanize(s)}
            </option>
          ))}
        </SelectField>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          Save plan
        </Button>
      </div>
    </form>
  );
}

function StageForm({ planId, sequence, onDone }: { planId: string; sequence: number; onDone(): void }) {
  const add = useAddStage(planId);
  const [error, setError] = useState<unknown>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<StageFormValues>({ resolver: zodResolver(stageFormSchema), defaultValues: { name: '', notes: '' } });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async (v) => {
        setError(null);
        try {
          await add.mutateAsync({ name: v.name, sequence, ...(v.notes ? { notes: v.notes } : {}) });
          onDone();
        } catch (e) {
          setError(e);
        }
      })}
    >
      <FormError error={error} />
      <TextField label={`Stage ${sequence} name`} error={errors.name?.message} {...register('name')} />
      <TextField label="Notes" error={errors.notes?.message} {...register('notes')} />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          Add stage
        </Button>
      </div>
    </form>
  );
}
