'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Surface, ToothStatus } from '../domain/clinical';
import { clinicalRepository as repo, type MedicalRecordPayload } from '../infrastructure/clinical.repository';

const recordKey = (patientId: string) => ['medical-record', patientId] as const;
const teethKey = (patientId: string) => ['teeth', patientId] as const;

export function useMedicalRecord(patientId: string) {
  return useQuery({ queryKey: recordKey(patientId), queryFn: () => repo.getMedicalRecord(patientId) });
}

export function useSaveMedicalRecord(patientId: string, existingId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: MedicalRecordPayload) =>
      existingId ? repo.updateMedicalRecord(existingId, payload) : repo.createMedicalRecord(patientId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: recordKey(patientId) }),
  });
}

export function useTeeth(patientId: string) {
  return useQuery({ queryKey: teethKey(patientId), queryFn: () => repo.listTeeth(patientId) });
}

export function useSaveTooth(patientId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ num, ...payload }: { num: number; status?: ToothStatus; surfaces?: Surface[]; notes?: string }) =>
      repo.saveTooth(patientId, num, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: teethKey(patientId) }),
  });
}
