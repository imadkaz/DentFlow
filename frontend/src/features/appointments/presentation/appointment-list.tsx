'use client';

import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useDoctors, useMyDoctor } from '@/features/doctors/presentation/hooks';
import { useCan } from '@/features/auth/presentation/can';
import { usePatients } from '@/features/patients/presentation/hooks';
import { Badge, humanize } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Modal } from '@/shared/components/ui/modal';
import { EmptyState, FormError } from '@/shared/components/ui/states';
import { Table, Td, Th } from '@/shared/components/ui/table';
import { formatDate, timeOnly } from '@/shared/utils/format';
import { useAuth } from '@/features/auth/presentation/auth-provider';
import {
  NEXT_STATUS,
  addMinutes,
  appointmentStatusTone,
  type Appointment,
} from '../domain/appointment';
import { AppointmentForm } from './appointment-form';
import { useDeleteAppointment, useSetAppointmentStatus } from './hooks';

interface Props {
  appointments: Appointment[];
  /** Hide the patient column when the list is already scoped to one patient. */
  showPatient?: boolean;
  emptyText?: string;
}

export function AppointmentList({ appointments, showPatient = true, emptyText = 'No appointments.' }: Props) {
  const patients = usePatients();
  const doctors = useDoctors();
  const myDoctor = useMyDoctor();
  const { role, writable } = useAuth();
  const canDelete = useCan('appointment.delete');
  const setStatus = useSetAppointmentStatus();
  const remove = useDeleteAppointment();
  const [editing, setEditing] = useState<Appointment | null>(null);

  if (appointments.length === 0) return <EmptyState title={emptyText} />;

  const patientName = (id: string) => patients.data?.find((p) => p.id === id)?.name ?? '…';
  const doctorName = (id: string) => doctors.data?.find((d) => d.id === id)?.name ?? '…';
  // Doctors may only touch their own appointments (the server enforces it; this avoids dead buttons).
  const canEdit = (a: Appointment) => writable && (role !== 'doctor' || a.doctorId === myDoctor?.id);

  return (
    <>
      <FormError error={setStatus.error ?? remove.error} />
      <Table>
        <thead>
          <tr>
            <Th>When</Th>
            {showPatient && <Th>Patient</Th>}
            <Th>Doctor</Th>
            <Th>Procedure</Th>
            <Th>Status</Th>
            <Th className="text-right">Actions</Th>
          </tr>
        </thead>
        <tbody>
          {appointments.map((a) => {
            const start = timeOnly(a.apptTime);
            return (
              <tr key={a.id}>
                <Td className="whitespace-nowrap">
                  <div className="font-medium">{formatDate(a.apptDate)}</div>
                  <div className="text-xs text-muted">
                    {start} – {addMinutes(start, a.durationMin)}
                  </div>
                </Td>
                {showPatient && <Td>{patientName(a.patientId)}</Td>}
                <Td>{doctorName(a.doctorId)}</Td>
                <Td>{a.procedure}</Td>
                <Td>
                  <Badge tone={appointmentStatusTone[a.status]}>{humanize(a.status)}</Badge>
                </Td>
                <Td>
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    {canEdit(a) &&
                      NEXT_STATUS[a.status].map((next) => (
                        <Button
                          key={next}
                          size="sm"
                          variant={next === 'cancelled' ? 'ghost' : 'secondary'}
                          disabled={setStatus.isPending}
                          onClick={() => setStatus.mutate({ id: a.id, status: next })}
                        >
                          {next === 'cancelled' ? 'Cancel' : humanize(next)}
                        </Button>
                      ))}
                    {canEdit(a) && a.status !== 'completed' && a.status !== 'cancelled' && (
                      <Button size="sm" variant="ghost" aria-label="Edit appointment" onClick={() => setEditing(a)}>
                        <Pencil className="size-4" />
                      </Button>
                    )}
                    {canDelete && writable && (
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label="Delete appointment"
                        onClick={() => {
                          if (window.confirm('Delete this appointment? Use Cancel to keep a record.')) remove.mutate(a.id);
                        }}
                      >
                        <Trash2 className="size-4 text-bad" />
                      </Button>
                    )}
                  </div>
                </Td>
              </tr>
            );
          })}
        </tbody>
      </Table>
      <Modal open={!!editing} title="Edit appointment" onClose={() => setEditing(null)}>
        {editing && <AppointmentForm appointment={editing} onDone={() => setEditing(null)} />}
      </Modal>
    </>
  );
}
