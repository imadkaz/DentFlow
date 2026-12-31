import { z } from 'zod';

export const PLAN_STATUSES = ['pending', 'active', 'completed', 'cancelled'] as const;
export type PlanStatus = (typeof PLAN_STATUSES)[number];

export interface TreatmentPlan {
  id: string;
  patientId: string;
  doctorId: string;
  treatmentType: string;
  startDate: string;
  endDate: string | null;
  /** Decimal currency units (NOT cents: only invoices use cents). */
  totalCost: number;
  /** Always 0 for now: the backend will compute it from paid invoices. Read-only. */
  paidAmount: number;
  status: PlanStatus;
  nextApptAt: string | null;
}

export interface TreatmentStage {
  id: string;
  planId: string;
  name: string;
  sequence: number;
  completed: boolean;
  completedAt: string | null;
  notes: string | null;
}

export const planFormSchema = z
  .object({
    doctorId: z.string().min(1, 'Choose a doctor'),
    treatmentType: z.string().trim().min(1, 'Treatment type is required').max(120),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a start date'),
    endDate: z.string(),
    totalCost: z.coerce.number('Enter an amount').min(0, 'Cannot be negative'),
    status: z.enum(PLAN_STATUSES),
  })
  .refine((v) => !v.endDate || v.endDate >= v.startDate, {
    path: ['endDate'],
    message: 'End date is before the start date',
  });
export type PlanFormValues = z.input<typeof planFormSchema>;
export type PlanFormOutput = z.output<typeof planFormSchema>;

export const stageFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  notes: z.string().trim().max(500),
});
export type StageFormValues = z.infer<typeof stageFormSchema>;

export const planStatusTone = { pending: 'warn', active: 'brand', completed: 'ok', cancelled: 'neutral' } as const;

/** Stages must be completed in order: only the first open one can be completed. */
export function nextOpenStage(stages: TreatmentStage[]): TreatmentStage | undefined {
  return [...stages].sort((a, b) => a.sequence - b.sequence).find((s) => !s.completed);
}

export function planProgress(stages: TreatmentStage[]): number {
  if (stages.length === 0) return 0;
  return Math.round((stages.filter((s) => s.completed).length / stages.length) * 100);
}

export function nextSequence(stages: TreatmentStage[]): number {
  return stages.reduce((max, s) => Math.max(max, s.sequence), 0) + 1;
}
