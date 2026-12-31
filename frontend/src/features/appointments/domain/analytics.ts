import { dateOnly } from '@/shared/utils/format';
import { startMinutes, type Appointment } from './appointment';

const active = (a: Appointment) => a.status !== 'cancelled';

/** Appointments per calendar day (cancelled ones are not counted). */
export function countByDay(appts: Appointment[], days: string[]): number[] {
  const counts = new Map<string, number>();
  for (const a of appts) if (active(a)) counts.set(dateOnly(a.apptDate), (counts.get(dateOnly(a.apptDate)) ?? 0) + 1);
  return days.map((d) => counts.get(d) ?? 0);
}

export interface Slice {
  label: string;
  value: number;
}

/** Most frequent procedures; the rest are folded into "Others". */
export function procedureBreakdown(appts: Appointment[], top = 4): Slice[] {
  const counts = new Map<string, number>();
  for (const a of appts) {
    if (!active(a)) continue;
    const key = a.procedure.trim() || 'Unspecified';
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value }));
  const head = sorted.slice(0, top);
  const rest = sorted.slice(top).reduce((sum, s) => sum + s.value, 0);
  return rest > 0 ? [...head, { label: 'Others', value: rest }] : head;
}

/** The next appointment that has not started yet, in clinic time. */
export function nextAppointment(appts: Appointment[], today: string, nowMinutes: number): Appointment | undefined {
  return appts
    .filter((a) => active(a) && a.status !== 'completed')
    .filter((a) => {
      const d = dateOnly(a.apptDate);
      return d > today || (d === today && startMinutes(a) >= nowMinutes);
    })
    .sort((a, b) => dateOnly(a.apptDate).localeCompare(dateOnly(b.apptDate)) || startMinutes(a) - startMinutes(b))[0];
}

/** Minutes since midnight in Beirut. */
export function minutesNowInBeirut(now: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Beirut', hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
  const [h = '0', m = '0'] = parts.split(':');
  return Number(h) * 60 + Number(m);
}
