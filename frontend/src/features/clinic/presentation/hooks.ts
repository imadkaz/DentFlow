'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/presentation/auth-provider';
import { clinicRepository as repo } from '../infrastructure/clinic.repository';

/** The current clinic (id comes from the verified session, never from a URL). */
export function useClinic() {
  const { clinicId } = useAuth();
  return useQuery({ queryKey: ['clinic', clinicId], queryFn: () => repo.get(clinicId!), enabled: !!clinicId });
}

/** Currency to format money with; USD until the clinic has loaded. */
export function useCurrency(): string {
  return useClinic().data?.currency ?? 'USD';
}

export function useUpdateClinic() {
  const { clinicId } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Parameters<typeof repo.update>[1]) => repo.update(clinicId!, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['clinic', clinicId] }),
  });
}

export function useUpdateProfile() {
  const { me, reloadMe } = useAuth();
  return useMutation({
    mutationFn: (payload: { firstName: string; lastName: string }) => repo.updateProfile(me!.user.id, payload),
    onSuccess: () => reloadMe(),
  });
}
