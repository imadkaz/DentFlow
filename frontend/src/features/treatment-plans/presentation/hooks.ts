'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { planRepository as repo, type PlanPayload } from '../infrastructure/plan.repository';

export const planKeys = {
  patient: (patientId: string) => ['plans', patientId] as const,
  stages: (planId: string) => ['stages', planId] as const,
};

export function usePlans(patientId: string) {
  return useQuery({ queryKey: planKeys.patient(patientId), queryFn: () => repo.byPatient(patientId) });
}

export function useStages(planId: string) {
  return useQuery({ queryKey: planKeys.stages(planId), queryFn: () => repo.stages(planId) });
}

export function useSavePlan(patientId: string, planId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: PlanPayload) =>
      planId ? repo.update(planId, payload) : repo.create({ ...payload, patientId }),
    onSuccess: () => qc.invalidateQueries({ queryKey: planKeys.patient(patientId) }),
  });
}

export function useDeletePlan(patientId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => repo.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: planKeys.patient(patientId) }),
  });
}

export function useAddStage(planId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { name: string; sequence: number; notes?: string }) => repo.addStage({ planId, ...payload }),
    onSuccess: () => qc.invalidateQueries({ queryKey: planKeys.stages(planId) }),
  });
}

export function useCompleteStage(planId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => repo.completeStage(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: planKeys.stages(planId) }),
  });
}

export function useRemoveStage(planId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => repo.removeStage(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: planKeys.stages(planId) }),
  });
}
