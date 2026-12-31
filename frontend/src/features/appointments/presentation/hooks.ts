'use client';

import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { useDoctors } from '@/features/doctors/presentation/hooks';
import { bookAppointment } from '../application/book-appointment';
import type { Appointment, AppointmentFormOutput, AppointmentStatus } from '../domain/appointment';
import { appointmentRepository as repo } from '../infrastructure/appointment.repository';

export const appointmentKeys = {
  doctor: (id: string) => ['appointments', 'doctor', id] as const,
  patient: (id: string) => ['appointments', 'patient', id] as const,
  all: ['appointments'] as const,
};

export function useDoctorAppointments(doctorId: string | undefined) {
  return useQuery({
    queryKey: appointmentKeys.doctor(doctorId ?? ''),
    queryFn: () => repo.byDoctor(doctorId!),
    enabled: !!doctorId,
  });
}

export function usePatientAppointments(patientId: string) {
  return useQuery({ queryKey: appointmentKeys.patient(patientId), queryFn: () => repo.byPatient(patientId) });
}

/**
 * There is no clinic-wide appointments endpoint yet, so "the whole clinic" is the union
 * of every doctor's list. Fine for a handful of doctors; replace when the API grows one.
 */
export function useClinicAppointments() {
  const doctors = useDoctors();
  const results = useQueries({
    queries: (doctors.data ?? []).map((d) => ({
      queryKey: appointmentKeys.doctor(d.id),
      queryFn: () => repo.byDoctor(d.id),
    })),
  });
  return {
    isLoading: doctors.isLoading || results.some((r) => r.isLoading),
    error: doctors.error ?? results.find((r) => r.error)?.error ?? null,
    data: results.flatMap((r) => r.data ?? []) as Appointment[],
  };
}

export function useBookAppointment(editingId?: string, doctorSchedule: Appointment[] = []) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (form: AppointmentFormOutput) => bookAppointment(repo, form, doctorSchedule, editingId),
    onSuccess: () => qc.invalidateQueries({ queryKey: appointmentKeys.all }),
  });
}

export function useSetAppointmentStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) => repo.update(id, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: appointmentKeys.all }),
  });
}

export function useDeleteAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => repo.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: appointmentKeys.all }),
  });
}
