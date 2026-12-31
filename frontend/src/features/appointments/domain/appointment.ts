import { z } from 'zod';
import { dateOnly, timeOnly, toTimeIso } from '@/shared/utils/format';

export const APPOINTMENT_STATUSES = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  procedure: string;
  apptDate: string; // ISO at UTC midnight
  apptTime: string; // 1970-01-01THH:mm:ss.000Z -> time of day only
  durationMin: number;
  status: AppointmentStatus;
  notes: string | null;
  createdAt: string;
}

export const appointmentFormSchema = z.object({
  patientId: z.string().min(1, 'Choose a patient'),
  doctorId: z.string().min(1, 'Choose a doctor'),
  procedure: z.string().trim().min(1, 'Procedure is required').max(120, 'Too long (max 120)'),
  apptDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date'),
  apptTime: z.string().regex(/^\d{2}:\d{2}$/, 'Choose a time'),
  durationMin: z.coerce.number().int('Whole minutes only').min(5, 'At least 5 minutes').max(480, 'At most 8 hours'),
  notes: z.string().trim().max(1000),
});
export type AppointmentFormValues = z.input<typeof appointmentFormSchema>;
export type AppointmentFormOutput = z.output<typeof appointmentFormSchema>;

export interface AppointmentPayload {
  patientId: string;
  doctorId: string;
  procedure: string;
  apptDate: string;
  apptTime: string;
  durationMin: number;
  status?: AppointmentStatus;
  notes?: string;
}

export function toAppointmentPayload(v: AppointmentFormOutput): AppointmentPayload {
  const payload: AppointmentPayload = {
    patientId: v.patientId,
    doctorId: v.doctorId,
    procedure: v.procedure,
    apptDate: v.apptDate,
    apptTime: toTimeIso(v.apptDate, v.apptTime),
    durationMin: v.durationMin,
  };
  if (v.notes) payload.notes = v.notes;
  return payload;
}

export const appointmentStatusTone = {
  pending: 'warn',
  confirmed: 'info',
  in_progress: 'brand',
  completed: 'ok',
  cancelled: 'neutral',
} as const;

// ---------------------------------------------------------------- business rules

/** Minutes since midnight of an appointment's start. */
export function startMinutes(a: Pick<Appointment, 'apptTime'>): number {
  const [h = '0', m = '0'] = timeOnly(a.apptTime).split(':');
  return Number(h) * 60 + Number(m);
}

export function endMinutes(a: Pick<Appointment, 'apptTime' | 'durationMin'>): number {
  return startMinutes(a) + a.durationMin;
}

/** "09:30" + 45 -> "10:15" */
export function addMinutes(time: string, minutes: number): string {
  const [h = '0', m = '0'] = time.split(':');
  const total = (Number(h) * 60 + Number(m) + minutes) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/**
 * Early warning only. The backend is the authority (it answers 409): this lets the form
 * tell the user before the round trip, using the appointments already loaded.
 */
export function findOverlap(
  candidate: { doctorId: string; apptDate: string; apptTime: string; durationMin: number },
  existing: Appointment[],
  ignoreId?: string,
): Appointment | undefined {
  const [h = '0', m = '0'] = candidate.apptTime.split(':');
  const start = Number(h) * 60 + Number(m);
  const end = start + candidate.durationMin;
  return existing.find(
    (a) =>
      a.id !== ignoreId &&
      a.status !== 'cancelled' &&
      a.doctorId === candidate.doctorId &&
      dateOnly(a.apptDate) === candidate.apptDate &&
      startMinutes(a) < end &&
      start < endMinutes(a),
  );
}

/** Next states a user may move an appointment to from the list. */
export const NEXT_STATUS: Record<AppointmentStatus, AppointmentStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['in_progress', 'cancelled'],
  in_progress: ['completed'],
  completed: [],
  cancelled: [],
};
