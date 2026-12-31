'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { PatientPayload } from '../domain/patient';
import { patientRepository as repo } from '../infrastructure/patient.repository';

export const patientKeys = {
  all: ['patients'] as const,
  detail: (id: string) => ['patients', id] as const,
};

export function usePatients() {
  return useQuery({ queryKey: patientKeys.all, queryFn: () => repo.list() });
}

export function usePatient(id: string) {
  return useQuery({ queryKey: patientKeys.detail(id), queryFn: () => repo.get(id) });
}

export function useCreatePatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: PatientPayload) => repo.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: patientKeys.all }),
  });
}

export function useUpdatePatient(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<PatientPayload>) => repo.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: patientKeys.all }),
  });
}

export function useDeletePatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => repo.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: patientKeys.all }),
  });
}
