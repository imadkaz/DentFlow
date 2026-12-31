'use client';

import { Plus } from 'lucide-react';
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

export default function AppointmentsPage() {
  const [date, setDate] = useState(todayInBeirut());
  const [doctorId, setDoctorId] = useState('');
  const [booking, setBooking] = useState(false);
  const doctors = useDoctors();
  const appts = useClinicAppointments();
  const { writable } = useAuth();
  const canCreate = useCan('appointment.create') && writable;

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
        </div>
        {appts.isLoading ? (
          <Spinner />
        ) : appts.error ? (
          <ErrorState error={appts.error} />
        ) : (
          <AppointmentList appointments={day} emptyText="Nothing booked for this day." />
        )}
      </Card>
      <Modal open={booking} title="Book appointment" onClose={() => setBooking(false)}>
        {booking && <AppointmentForm presetDate={date} presetDoctorId={doctorId} onDone={() => setBooking(false)} />}
      </Modal>
    </>
  );
}
