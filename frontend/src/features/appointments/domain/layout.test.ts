import { describe, expect, it } from 'vitest';
import type { Appointment } from './appointment';
import { assignLanes } from './layout';

const at = (id: string, time: string, durationMin: number): Appointment =>
  ({ id, apptTime: `1970-01-01T${time}:00.000Z`, durationMin }) as Appointment;

describe('assignLanes', () => {
  it('keeps non-overlapping appointments in one full-width lane', () => {
    const r = assignLanes([at('a', '09:00', 30), at('b', '09:30', 30)]);
    expect(r.map((p) => [p.lane, p.lanes])).toEqual([[0, 1], [0, 1]]);
  });
  it('puts overlapping appointments side by side', () => {
    const r = assignLanes([at('a', '09:00', 60), at('b', '09:30', 30)]);
    expect(r.map((p) => [p.appt.id, p.lane, p.lanes])).toEqual([['a', 0, 2], ['b', 1, 2]]);
  });
  it('reuses a lane once it is free and sizes lanes per cluster', () => {
    const r = assignLanes([at('a', '09:00', 60), at('b', '09:15', 30), at('c', '09:45', 30), at('d', '12:00', 30)]);
    const by = Object.fromEntries(r.map((p) => [p.appt.id, [p.lane, p.lanes]]));
    expect(by).toEqual({ a: [0, 2], b: [1, 2], c: [1, 2], d: [0, 1] });
  });
});
