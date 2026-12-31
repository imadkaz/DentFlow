'use client';

import clsx from 'clsx';
import { useEffect, useState } from 'react';
import { dateOnly, timeOnly, todayInBeirut } from '@/shared/utils/format';
import { dayMonthLabel, eachDay, weekdayLabel } from '@/shared/utils/dates';
import { endMinutes, startMinutes, type Appointment, type AppointmentStatus } from '../domain/appointment';
import { minutesNowInBeirut } from '../domain/analytics';
import { assignLanes } from '../domain/layout';

const FIRST_HOUR = 7;
const LAST_HOUR = 20; // exclusive end of the grid
const HOUR_PX = 64;

const blockTone: Record<AppointmentStatus, string> = {
  pending: 'border-amber bg-amber-soft text-warn',
  confirmed: 'border-brand bg-brand-soft text-brand-strong',
  in_progress: 'border-ink bg-ink text-white',
  completed: 'border-ok bg-ok-soft text-ok',
  cancelled: 'border-line bg-soft text-muted line-through',
};

interface Props {
  weekStart: string;
  appointments: Appointment[];
  patientName(id: string): string;
  doctorName(id: string): string;
  onSelect(a: Appointment): void;
}

export function WeekCalendar({ weekStart, appointments, patientName, doctorName, onSelect }: Props) {
  const days = eachDay(weekStart, 7);
  const today = todayInBeirut();
  const hours = Array.from({ length: LAST_HOUR - FIRST_HOUR }, (_, i) => FIRST_HOUR + i);
  const [nowMin, setNowMin] = useState<number | null>(null);

  // Client-only clock: avoids a server/client mismatch and keeps the "now" line moving.
  useEffect(() => {
    const tick = () => setNowMin(minutesNowInBeirut());
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[44rem]">
        <div className="grid grid-cols-[3.5rem_repeat(7,1fr)] border-b border-line">
          <div />
          {days.map((d) => (
            <div key={d} className="px-2 py-3 text-center">
              <p className="text-xs uppercase tracking-wide text-muted">{weekdayLabel(d)}</p>
              <p
                className={clsx(
                  'mx-auto mt-1 flex size-8 items-center justify-center rounded-full text-sm font-semibold',
                  d === today ? 'bg-brand text-white' : 'text-ink',
                )}
              >
                {dayMonthLabel(d).split(' ')[0]}
              </p>
            </div>
          ))}
        </div>

        <div className="relative grid grid-cols-[3.5rem_repeat(7,1fr)]" style={{ height: hours.length * HOUR_PX }}>
          <div>
            {hours.map((h) => (
              <div key={h} className="pr-2 text-right text-[11px] text-muted" style={{ height: HOUR_PX }}>
                <span className="relative -top-2">{String(h).padStart(2, '0')}:00</span>
              </div>
            ))}
          </div>
          {days.map((d) => {
            const placed = assignLanes(appointments.filter((a) => dateOnly(a.apptDate) === d));
            return (
              <div key={d} className={clsx('relative border-l border-line', d === today && 'bg-brand-soft/30')}>
                {hours.map((h) => (
                  <div key={h} className="border-t border-line/70" style={{ height: HOUR_PX }} />
                ))}
                {d === today && nowMin !== null && nowMin >= FIRST_HOUR * 60 && nowMin < LAST_HOUR * 60 && (
                  <div
                    aria-hidden
                    className="absolute inset-x-0 z-10 border-t-2 border-bad"
                    style={{ top: ((nowMin - FIRST_HOUR * 60) / 60) * HOUR_PX }}
                  >
                    <span className="absolute -left-1 -top-[5px] size-2 rounded-full bg-bad" />
                  </div>
                )}
                {placed.map(({ appt, lane, lanes }) => {
                  const top = ((startMinutes(appt) - FIRST_HOUR * 60) / 60) * HOUR_PX;
                  const height = Math.max(((endMinutes(appt) - startMinutes(appt)) / 60) * HOUR_PX, 22);
                  if (top + height < 0 || top > hours.length * HOUR_PX) return null;
                  return (
                    <button
                      key={appt.id}
                      type="button"
                      onClick={() => onSelect(appt)}
                      title={`${patientName(appt.patientId)} · ${appt.procedure} · ${doctorName(appt.doctorId)}`}
                      className={clsx(
                        'absolute overflow-hidden rounded-lg border-l-4 px-1.5 py-1 text-left text-[11px] leading-tight shadow-sm transition-shadow hover:shadow-md',
                        blockTone[appt.status],
                      )}
                      style={{
                        top,
                        height: height - 2,
                        left: `calc(${(lane / lanes) * 100}% + 2px)`,
                        width: `calc(${100 / lanes}% - 4px)`,
                      }}
                    >
                      {height < 44 ? (
                        <span className="block truncate">
                          <b>{patientName(appt.patientId)}</b> · {timeOnly(appt.apptTime)}
                        </span>
                      ) : (
                        <>
                          <span className="block truncate font-semibold">{patientName(appt.patientId)}</span>
                          <span className="block truncate opacity-80">
                            {timeOnly(appt.apptTime)} · {appt.procedure}
                          </span>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
