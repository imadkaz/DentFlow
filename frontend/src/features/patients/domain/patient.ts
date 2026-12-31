import { z } from 'zod';

export const PATIENT_STATUSES = ['new', 'active', 'inactive'] as const;
export type PatientStatus = (typeof PATIENT_STATUSES)[number];

export interface Patient {
  id: string;
  clinicId: string;
  name: string;
  /** Exactly 3 characters (backend rule). */
  initials: string;
  status: PatientStatus;
  phone: string | null;
  email: string | null;
  address: string | null;
  /** ISO at UTC midnight: use dateOnly() before showing or editing. */
  dateOfBirth: string | null;
  createdAt: string;
}

const optionalText = (max: number, label: string) =>
  z.string().trim().max(max, `${label} is too long (max ${max})`);

/** Form values are strings; empty means "not provided". */
export const patientFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120, 'Name is too long (max 120)'),
  initials: z.string().trim().length(3, 'Exactly 3 characters'),
  status: z.enum(PATIENT_STATUSES),
  phone: optionalText(30, 'Phone'),
  email: z.union([z.literal(''), z.string().trim().email('Enter a valid email').max(120)]),
  address: optionalText(300, 'Address'),
  dateOfBirth: z
    .string()
    .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Use a valid date')
    .refine((v) => v === '' || v <= new Date().toISOString().slice(0, 10), 'Cannot be in the future'),
});
export type PatientFormValues = z.infer<typeof patientFormSchema>;

/** What the API receives: empty strings become "not provided". */
export interface PatientPayload {
  name: string;
  initials: string;
  status: PatientStatus;
  phone?: string;
  email?: string;
  address?: string;
  dateOfBirth?: string | null;
}

export function toPatientPayload(v: PatientFormValues, mode: 'create' | 'update'): PatientPayload {
  const payload: PatientPayload = { name: v.name, initials: v.initials.toUpperCase(), status: v.status };
  if (v.phone) payload.phone = v.phone;
  if (v.email) payload.email = v.email;
  if (v.address) payload.address = v.address;
  if (v.dateOfBirth) payload.dateOfBirth = v.dateOfBirth;
  else if (mode === 'update') payload.dateOfBirth = null; // clears it
  return payload;
}

export function patientToFormValues(p?: Patient): PatientFormValues {
  return {
    name: p?.name ?? '',
    initials: p?.initials ?? '',
    status: p?.status ?? 'new',
    phone: p?.phone ?? '',
    email: p?.email ?? '',
    address: p?.address ?? '',
    dateOfBirth: p?.dateOfBirth ? p.dateOfBirth.slice(0, 10) : '',
  };
}

export const patientStatusTone = { new: 'info', active: 'ok', inactive: 'neutral' } as const;
