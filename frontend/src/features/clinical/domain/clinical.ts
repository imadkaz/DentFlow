import { z } from 'zod';

// ------------------------------------------------------------------ medical record

export const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;
export type BloodType = (typeof BLOOD_TYPES)[number];

export interface MedicalRecord {
  id: string;
  patientId: string;
  allergies: string[];
  conditions: string[];
  medications: string[];
  bloodType: BloodType | null;
  notes: string | null;
  updatedAt: string;
}

/** The form edits lists as comma/line separated text. */
export const medicalRecordFormSchema = z.object({
  allergies: z.string(),
  conditions: z.string(),
  medications: z.string(),
  bloodType: z.union([z.literal(''), z.enum(BLOOD_TYPES)]),
  notes: z.string().trim().max(2000),
});
export type MedicalRecordFormValues = z.infer<typeof medicalRecordFormSchema>;

export function splitList(text: string): string[] {
  return text
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function medicalRecordToForm(r?: MedicalRecord | null): MedicalRecordFormValues {
  return {
    allergies: r?.allergies.join(', ') ?? '',
    conditions: r?.conditions.join(', ') ?? '',
    medications: r?.medications.join(', ') ?? '',
    bloodType: r?.bloodType ?? '',
    notes: r?.notes ?? '',
  };
}

export function toMedicalRecordPayload(v: MedicalRecordFormValues) {
  return {
    allergies: splitList(v.allergies),
    conditions: splitList(v.conditions),
    medications: splitList(v.medications),
    ...(v.bloodType ? { bloodType: v.bloodType } : {}),
    notes: v.notes,
  };
}

// ------------------------------------------------------------------ teeth

export const TOOTH_STATUSES = ['healthy', 'treatment_needed', 'in_treatment', 'completed', 'missing', 'extracted'] as const;
export type ToothStatus = (typeof TOOTH_STATUSES)[number];

export const SURFACES = ['mesial', 'distal', 'buccal', 'lingual', 'occlusal', 'incisal'] as const;
export type Surface = (typeof SURFACES)[number];

export interface ToothRecord {
  id: string;
  patientId: string;
  toothNumber: number;
  surfaces: Surface[];
  status: ToothStatus;
  notes: string | null;
  recordedAt: string;
}

export const toothStatusTone = {
  healthy: 'ok',
  treatment_needed: 'bad',
  in_treatment: 'warn',
  completed: 'info',
  missing: 'neutral',
  extracted: 'neutral',
} as const;

/** Adult dentition, Universal numbering. Upper arch 1–16 (right to left), lower 17–32 (left to right). */
export const UPPER_TEETH = Array.from({ length: 16 }, (_, i) => i + 1);
export const LOWER_TEETH = Array.from({ length: 16 }, (_, i) => 32 - i);

export const toothSchema = z.object({
  status: z.enum(TOOTH_STATUSES),
  surfaces: z.array(z.enum(SURFACES)),
  notes: z.string().trim().max(500),
});
export type ToothFormValues = z.infer<typeof toothSchema>;
