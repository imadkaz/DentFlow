import { describe, expect, it } from 'vitest';
import type { Appointment } from './appointment';
import { countByDay, nextAppointment, procedureBreakdown } from './analytics';

const a = (over: Partial<Appointment>): Appointment => ({
  id: Math.random().toString(),
  patientId: 'p',
  doctorId: 'd',
  procedure: 'Check-up',
  apptDate: '2031-01-05T00:00:00.000Z',
  apptTime: '1970-01-01T10:00:00.000Z',
  durationMin: 30,
  status: 'confirmed',
  notes: null,
  createdAt: '',
  ...over,
});

describe('analytics', () => {
  it('counts per day and ignores cancelled', () => {
    const list = [a({}), a({}), a({ status: 'cancelled' }), a({ apptDate: '2031-01-06T00:00:00.000Z' })];
    expect(countByDay(list, ['2031-01-05', '2031-01-06', '2031-01-07'])).toEqual([2, 1, 0]);
  });
  it('folds the long tail into Others', () => {
    const list = ['A', 'A', 'A', 'B', 'B', 'C', 'D', 'E', 'F'].map((procedure) => a({ procedure }));
    const slices = procedureBreakdown(list, 2);
    expect(slices).toEqual([
      { label: 'A', value: 3 },
      { label: 'B', value: 2 },
      { label: 'Others', value: 4 },
    ]);
  });
  it('finds the next appointment not yet started', () => {
    const early = a({ id: 'early', apptTime: '1970-01-01T08:00:00.000Z' });
    const later = a({ id: 'later', apptTime: '1970-01-01T15:00:00.000Z' });
    const tomorrow = a({ id: 'tomorrow', apptDate: '2031-01-06T00:00:00.000Z' });
    expect(nextAppointment([tomorrow, later, early], '2031-01-05', 9 * 60)?.id).toBe('later');
    expect(nextAppointment([tomorrow, later, early], '2031-01-05', 16 * 60)?.id).toBe('tomorrow');
    expect(nextAppointment([a({ status: 'completed' })], '2031-01-05', 0)).toBeUndefined();
  });
});
