'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useDoctors } from '@/features/doctors/presentation/hooks';
import { usePatients } from '@/features/patients/presentation/hooks';
import { Button } from '@/shared/components/ui/button';
import { SelectField, TextAreaField, TextField } from '@/shared/components/ui/field';
import { FormError } from '@/shared/components/ui/states';
import { dateOnly, timeOnly } from '@/shared/utils/format';
import {
  appointmentFormSchema,
  type Appointment,
  type AppointmentFormOutput,
  type AppointmentFormValues,
} from '../domain/appointment';
import { useBookAppointment, useDoctorAppointments } from './hooks';

interface Props {
  /** Present when editing. */
  appointment?: Appointment;
  presetPatientId?: string;
  presetDoctorId?: string;
  presetDate?: string;
  onDone(): void;
}

export function AppointmentForm({ appointment, presetPatientId, presetDoctorId, presetDate, onDone }: Props) {
  const patients = usePatients();
  const doctors = useDoctors();
  const [error, setError] = useState<unknown>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<AppointmentFormValues, unknown, AppointmentFormOutput>({
    resolver: zodResolver(appointmentFormSchema),
    defaultValues: {
      patientId: appointment?.patientId ?? presetPatientId ?? '',
      doctorId: appointment?.doctorId ?? presetDoctorId ?? '',
      procedure: appointment?.procedure ?? '',
      apptDate: appointment ? dateOnly(appointment.apptDate) : (presetDate ?? ''),
      apptTime: appointment ? timeOnly(appointment.apptTime) : '',
      durationMin: appointment?.durationMin ?? 30,
      notes: appointment?.notes ?? '',
    },
  });

  // Load the chosen doctor's schedule so the use case can warn about overlaps instantly.
  const doctorId = useWatch({ control, name: 'doctorId' });
  const schedule = useDoctorAppointments(doctorId || undefined);
  const book = useBookAppointment(appointment?.id, schedule.data ?? []);

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async (values) => {
        setError(null);
        try {
          await book.mutateAsync(values);
          onDone();
        } catch (e) {
          setError(e);
        }
      })}
    >
      <FormError error={error} />
      <SelectField label="Patient" error={errors.patientId?.message} {...register('patientId')}>
        <option value="">Select a patient…</option>
        {patients.data?.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </SelectField>
      <SelectField label="Doctor" error={errors.doctorId?.message} {...register('doctorId')}>
        <option value="">Select a doctor…</option>
        {doctors.data?.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
      </SelectField>
      <TextField label="Procedure" placeholder="e.g. Check-up, Root canal" error={errors.procedure?.message} {...register('procedure')} />
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField label="Date" type="date" error={errors.apptDate?.message} {...register('apptDate')} />
        <TextField label="Time" type="time" error={errors.apptTime?.message} {...register('apptTime')} />
        <TextField
          label="Minutes"
          type="number"
          min={5}
          step={5}
          error={errors.durationMin?.message}
          {...register('durationMin')}
        />
      </div>
      <TextAreaField label="Notes" error={errors.notes?.message} {...register('notes')} />
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {appointment ? 'Save changes' : 'Book appointment'}
        </Button>
      </div>
    </form>
  );
}
