'use client';

import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useClinicAppointments } from '@/features/appointments/presentation/hooks';
import { AppointmentForm } from '@/features/appointments/presentation/appointment-form';
import { AppointmentList } from '@/features/appointments/presentation/appointment-list';
import { startMinutes } from '@/features/appointments/domain/appointment';
import { useAuth } from '@/features/auth/presentation/auth-provider';
import { useCan } from '@/features/auth/presentation/can';
import { useDoctors } from '@/features/doctors/presentation/hooks';
import { Button } from '@/shared/components/ui/button';
import { Card, PageHeader } from '@/shared/components/ui/card';
import { Modal } from '@/shared/components/ui/modal';
import { ErrorState, Spinner } from '@/shared/components/ui/states';
import { dateOnly, todayInBeirut } from '@/shared/utils/format';
import { addDays, dayMonthLabel, startOfWeek } from '@/shared/utils/dates';
import { usePatients } from '@/features/patients/presentation/hooks';
import { WeekCalendar } from '@/features/appointments/presentation/week-calendar';
import type { Appointment } from '@/features/appointments/domain/appointment';

export default function AppointmentsPage() {
  const [view, setView] = useState<'week' | 'day'>('week');
  const [editing, setEditing] = useState<Appointment | null>(null);
  const patients = usePatients();
  const [date, setDate] = useState(todayInBeirut());
  const [doctorId, setDoctorId] = useState('');
  const [booking, setBooking] = useState(false);
  const doctors = useDoctors();
  const appts = useClinicAppointments();
  const { writable } = useAuth();
  const canCreate = useCan('appointment.create') && writable;

  const weekStart = startOfWeek(date);
  const visible = useMemo(
    () => appts.data.filter((a) => !doctorId || a.doctorId === doctorId),
    [appts.data, doctorId],
  );

  const day = useMemo(
    () =>
      appts.data
        .filter((a) => dateOnly(a.apptDate) === date && (!doctorId || a.doctorId === doctorId))
        .sort((a, b) => startMinutes(a) - startMinutes(b)),
    [appts.data, date, doctorId],
  );

  return (
    <>
      <PageHeader
        title="Appointments"
        description="Everything booked for the selected day."
        action={
          canCreate && (
            <Button onClick={() => setBooking(true)}>
              <Plus className="size-4" /> Book appointment
            </Button>
          )
        }
      />
      <Card>
        <div className="flex flex-wrap items-end gap-4 border-b border-line p-4">
          <label className="text-sm font-medium">
            Day
            <input
              type="date"
              value={date}
              onChange={(e) => e.target.value && setDate(e.target.value)}
              className="mt-1 block h-10 rounded-xl border border-line bg-surface px-3 text-sm"
            />
          </label>
          <label className="text-sm font-medium">
            Doctor
            <select
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              className="mt-1 block h-10 rounded-xl border border-line bg-surface px-3 text-sm"
            >
              <option value="">All doctors</option>
              {doctors.data?.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
          <Button variant="ghost" onClick={() => setDate(todayInBeirut())}>
            Today
          </Button>
          {view === 'week' && (
            <div className="flex items-center gap-1">
              <Button variant="secondary" size="sm" aria-label="Previous week" onClick={() => setDate(addDays(weekStart, -7))}>
                <ChevronLeft className="size-4" />
              </Button>
              <span className="min-w-36 text-center text-sm font-medium">
                {dayMonthLabel(weekStart)} – {dayMonthLabel(addDays(weekStart, 6))}
              </span>
              <Button variant="secondary" size="sm" aria-label="Next week" onClick={() => setDate(addDays(weekStart, 7))}>
                <ChevronRight className="size-4" />
              </Button>
            </div>
          )}
          <div className="ml-auto flex rounded-lg bg-soft p-0.5 text-sm font-medium" role="group" aria-label="View">
            {(['week', 'day'] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={view === v ? 'rounded-md bg-surface px-3 py-1 text-ink shadow-sm' : 'px-3 py-1 text-muted'}
              >
                {v === 'week' ? 'Week' : 'Day'}
              </button>
            ))}
          </div>
        </div>
        {appts.isLoading ? (
          <Spinner />
        ) : appts.error ? (
          <ErrorState error={appts.error} />
        ) : view === 'week' ? (
          <WeekCalendar
            weekStart={weekStart}
            appointments={visible}
            patientName={(id) => patients.data?.find((p) => p.id === id)?.name ?? '…'}
            doctorName={(id) => doctors.data?.find((d) => d.id === id)?.name ?? '…'}
            onSelect={setEditing}
          />
        ) : (
          <AppointmentList appointments={day} emptyText="Nothing booked for this day." />
        )}
      </Card>
      <Modal open={!!editing} title="Appointment" onClose={() => setEditing(null)}>
        {editing && <AppointmentForm appointment={editing} onDone={() => setEditing(null)} />}
      </Modal>
      <Modal open={booking} title="Book appointment" onClose={() => setBooking(false)}>
        {booking && <AppointmentForm presetDate={date} presetDoctorId={doctorId} onDone={() => setBooking(false)} />}
      </Modal>
    </>
  );
}
