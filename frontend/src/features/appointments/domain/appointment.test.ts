import { describe, expect, it } from 'vitest';
import { addMinutes, findOverlap, type Appointment } from './appointment';

const appt = (over: Partial<Appointment>): Appointment => ({
  id: 'a1',
  patientId: 'p',
  doctorId: 'd1',
  procedure: 'Check-up',
  apptDate: '2031-01-05T00:00:00.000Z',
  apptTime: '1970-01-01T10:00:00.000Z',
  durationMin: 30,
  status: 'confirmed',
  notes: null,
  createdAt: '',
  ...over,
});
const candidate = { doctorId: 'd1', apptDate: '2031-01-05', apptTime: '10:15', durationMin: 30 };

describe('findOverlap', () => {
  it('detects an overlapping slot for the same doctor and day', () => {
    expect(findOverlap(candidate, [appt({})])?.id).toBe('a1');
  });
  it('allows back-to-back appointments', () => {
    expect(findOverlap({ ...candidate, apptTime: '10:30' }, [appt({})])).toBeUndefined();
  });
  it('ignores other doctors, other days and cancelled appointments', () => {
    expect(findOverlap(candidate, [appt({ doctorId: 'd2' })])).toBeUndefined();
    expect(findOverlap(candidate, [appt({ apptDate: '2031-01-06T00:00:00.000Z' })])).toBeUndefined();
    expect(findOverlap(candidate, [appt({ status: 'cancelled' })])).toBeUndefined();
  });
  it('ignores the appointment being edited', () => {
    expect(findOverlap(candidate, [appt({})], 'a1')).toBeUndefined();
  });
});

describe('addMinutes', () => {
  it('adds across the hour', () => expect(addMinutes('09:45', 30)).toBe('10:15'));
});
