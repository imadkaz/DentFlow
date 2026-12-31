'use client';

import { CalendarCheck, CalendarDays, Check, Clock, Users, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { addMinutes, startMinutes, type Appointment } from '@/features/appointments/domain/appointment';
import { countByDay, minutesNowInBeirut, nextAppointment, procedureBreakdown } from '@/features/appointments/domain/analytics';
import { AppointmentList } from '@/features/appointments/presentation/appointment-list';
import { useClinicAppointments, useSetAppointmentStatus } from '@/features/appointments/presentation/hooks';
import { useAuth } from '@/features/auth/presentation/auth-provider';
import { useCan } from '@/features/auth/presentation/can';
import { useDoctors } from '@/features/doctors/presentation/hooks';
import { usePatients } from '@/features/patients/presentation/hooks';
import { BarChart, Donut } from '@/shared/components/charts';
import { Button } from '@/shared/components/ui/button';
import { Card, CardBody, CardHeader, PageHeader } from '@/shared/components/ui/card';
import { dateOnly, formatDate, timeOnly, todayInBeirut } from '@/shared/utils/format';
import { addDays, dayMonthLabel, eachDay, startOfWeek, weekdayLabel } from '@/shared/utils/dates';

type Range = 'week' | 'month';

export default function DashboardPage() {
  const { me, clinicName, writable } = useAuth();
  const canEdit = useCan('appointment.update') && writable;
  const patients = usePatients();
  const doctors = useDoctors();
  const appts = useClinicAppointments();
  const setStatus = useSetAppointmentStatus();
  const [range, setRange] = useState<Range>('week');
  const today = todayInBeirut();

  const data = appts.data;
  const live = data.filter((a) => a.status !== 'cancelled');
  const todays = live.filter((a) => dateOnly(a.apptDate) === today).sort((a, b) => startMinutes(a) - startMinutes(b));
  const weekStart = startOfWeek(today);
  const thisWeek = live.filter((a) => {
    const d = dateOnly(a.apptDate);
    return d >= weekStart && d <= addDays(weekStart, 6);
  }).length;
  const pending = data.filter((a) => a.status === 'pending' && dateOnly(a.apptDate) >= today);

  const days = range === 'week' ? eachDay(weekStart, 7) : eachDay(addDays(today, -14), 30);
  const bars = countByDay(data, days).map((value, i) => ({
    value,
    highlight: days[i] === today,
    label: range === 'week' ? weekdayLabel(days[i]!) : dayMonthLabel(days[i]!).split(' ')[0]!,
  }));

  const next = nextAppointment(data, today, minutesNowInBeirut());
  const patientName = (id: string) => patients.data?.find((p) => p.id === id)?.name ?? '…';
  const doctorName = (id: string) => doctors.data?.find((d) => d.id === id)?.name ?? '…';

  const kpis = [
    { label: 'Today', value: todays.length, icon: CalendarCheck, href: '/appointments' },
    { label: 'This week', value: thisWeek, icon: CalendarDays, href: '/appointments' },
    { label: 'Patients', value: patients.data?.length, icon: Users, href: '/patients' },
    { label: 'Awaiting confirmation', value: pending.length, icon: Clock, href: '/appointments' },
  ];

  return (
    <>
      <PageHeader title={`Welcome back, ${me?.user.firstName ?? ''}`} description={`${clinicName ?? ''} · ${formatDate(today)}`} />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, href }) => (
          <Link key={label} href={href}>
            <Card className="transition-shadow hover:shadow-md">
              <CardBody className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
                <span className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="text-sm text-muted">{label}</p>
                  <p className="text-2xl font-semibold tabular-nums">{value ?? '–'}</p>
                </div>
              </CardBody>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader
            title="Appointments"
            action={
              <div className="flex rounded-lg bg-soft p-0.5 text-xs font-medium" role="group" aria-label="Chart range">
                {(['week', 'month'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={range === r}
                    onClick={() => setRange(r)}
                    className={range === r ? 'rounded-md bg-surface px-3 py-1 text-ink shadow-sm' : 'px-3 py-1 text-muted'}
                  >
                    {r === 'week' ? 'Week' : 'Month'}
                  </button>
                ))}
              </div>
            }
          />
          <CardBody>
            <BarChart bars={bars} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Top procedures" description="All appointments except cancelled" />
          <CardBody>
            <Donut slices={procedureBreakdown(data)} />
          </CardBody>
        </Card>
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader title="Next patient" />
          <CardBody>
            {next ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-12 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white" aria-hidden>
                    {patients.data?.find((p) => p.id === next.patientId)?.initials ?? '…'}
                  </span>
                  <div className="min-w-0">
                    <Link href={`/patients/${next.patientId}`} className="block truncate font-semibold hover:text-brand">
                      {patientName(next.patientId)}
                    </Link>
                    <p className="truncate text-sm text-muted">{next.procedure}</p>
                  </div>
                </div>
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-muted">When</dt>
                    <dd className="font-medium">
                      {formatDate(next.apptDate)}, {timeOnly(next.apptTime)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Ends</dt>
                    <dd className="font-medium">{addMinutes(timeOnly(next.apptTime), next.durationMin)}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-xs text-muted">Doctor</dt>
                    <dd className="font-medium">{doctorName(next.doctorId)}</dd>
                  </div>
                </dl>
              </div>
            ) : (
              <p className="text-sm text-muted">Nothing coming up.</p>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Doctors today" />
          <CardBody className="space-y-3">
            {doctors.data?.length === 0 && <p className="text-sm text-muted">No doctors yet.</p>}
            {doctors.data?.map((d) => {
              const mine = todays.filter((a) => a.doctorId === d.id);
              const upcoming = mine.find((a) => startMinutes(a) >= minutesNowInBeirut());
              return (
                <div key={d.id} className="flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{d.name}</p>
                    <p className="truncate text-xs text-muted">{d.specialty ?? 'General'}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium tabular-nums">
                      {mine.length} {mine.length === 1 ? 'patient' : 'patients'}
                    </p>
                    <p className="text-xs text-muted">{upcoming ? `next ${timeOnly(upcoming.apptTime)}` : mine.length ? 'done for today' : 'free'}</p>
                  </div>
                </div>
              );
            })}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Needs confirmation" />
          <CardBody className="space-y-3">
            {pending.length === 0 && <p className="text-sm text-muted">All caught up.</p>}
            {pending.slice(0, 5).map((a) => (
              <ApprovalRow
                key={a.id}
                appt={a}
                patient={patientName(a.patientId)}
                canEdit={canEdit}
                busy={setStatus.isPending}
                onSet={(status) => setStatus.mutate({ id: a.id, status })}
              />
            ))}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Today's schedule" description="Cancelled appointments are hidden." />
        <AppointmentList appointments={todays} emptyText="Nothing scheduled for today." />
      </Card>
    </>
  );
}

function ApprovalRow({
  appt,
  patient,
  canEdit,
  busy,
  onSet,
}: {
  appt: Appointment;
  patient: string;
  canEdit: boolean;
  busy: boolean;
  onSet(status: 'confirmed' | 'cancelled'): void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 text-sm">
      <div className="min-w-0">
        <p className="truncate font-medium">{patient}</p>
        <p className="truncate text-xs text-muted">
          {formatDate(appt.apptDate)} · {timeOnly(appt.apptTime)} · {appt.procedure}
        </p>
      </div>
      {canEdit && (
        <div className="flex shrink-0 gap-1">
          <Button size="sm" variant="secondary" aria-label={`Confirm ${patient}`} disabled={busy} onClick={() => onSet('confirmed')}>
            <Check className="size-4 text-ok" />
          </Button>
          <Button size="sm" variant="secondary" aria-label={`Cancel ${patient}`} disabled={busy} onClick={() => onSet('cancelled')}>
            <X className="size-4 text-bad" />
          </Button>
        </div>
      )}
    </div>
  );
}
