import { describe, expect, it } from 'vitest';
import { can } from './permissions';

describe('permissions mirror the backend table', () => {
  it('owner and admin can do everything managed', () => {
    for (const role of ['owner', 'admin'] as const) {
      expect(can(role, 'doctor.manage')).toBe(true);
      expect(can(role, 'clinic.update')).toBe(true);
      expect(can(role, 'billing.write')).toBe(true);
    }
  });
  it('doctor: clinical yes, billing/booking/patient create no', () => {
    expect(can('doctor', 'clinical.write')).toBe(true);
    expect(can('doctor', 'billing.write')).toBe(false);
    expect(can('doctor', 'appointment.create')).toBe(false);
    expect(can('doctor', 'patient.create')).toBe(false);
    expect(can('doctor', 'patient.update')).toBe(true);
  });
  it('receptionist: front desk yes, clinical no', () => {
    expect(can('receptionist', 'patient.create')).toBe(true);
    expect(can('receptionist', 'appointment.create')).toBe(true);
    expect(can('receptionist', 'billing.write')).toBe(true);
    expect(can('receptionist', 'clinical.write')).toBe(false);
    expect(can('receptionist', 'doctor.manage')).toBe(false);
  });
  it('no role means no permission', () => expect(can(undefined, 'patient.update')).toBe(false));
});
