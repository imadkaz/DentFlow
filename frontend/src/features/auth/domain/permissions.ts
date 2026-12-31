import type { Role } from './types';

/**
 * UX-only mirror of the backend permission table (backend/src/middleware/roles.ts).
 * Hiding a button is NOT security: the server answers 403 regardless.
 */
const MANAGERS: Role[] = ['owner', 'admin'];
const CLINICAL: Role[] = ['owner', 'admin', 'doctor'];
const FRONT_DESK: Role[] = ['owner', 'admin', 'receptionist'];

export const PERMISSIONS = {
  'patient.create': FRONT_DESK,
  'patient.update': ['owner', 'admin', 'doctor', 'receptionist'],
  'patient.delete': FRONT_DESK,
  'appointment.create': FRONT_DESK,
  'appointment.update': ['owner', 'admin', 'doctor', 'receptionist'],
  'appointment.delete': FRONT_DESK,
  'clinical.write': CLINICAL, // medical record, teeth chart, treatment plans & stages
  'billing.write': FRONT_DESK, // invoices & payments
  'doctor.manage': MANAGERS,
  'clinic.update': MANAGERS,
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export function can(role: Role | undefined, permission: Permission): boolean {
  if (!role) return false;
  return (PERMISSIONS[permission] as readonly Role[]).includes(role);
}
