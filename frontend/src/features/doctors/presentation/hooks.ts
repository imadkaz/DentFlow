'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/presentation/auth-provider';
import type { CreateDoctorPayload, Doctor } from '../domain/doctor';
import { doctorRepository as repo } from '../infrastructure/doctor.repository';

export const doctorKeys = { all: ['doctors'] as const };

export function useDoctors() {
  return useQuery({ queryKey: doctorKeys.all, queryFn: () => repo.list() });
}

/** The doctor profile of the logged-in user, if they have one (doctors may only edit their own appointments). */
export function useMyDoctor(): Doctor | undefined {
  const { me } = useAuth();
  const { data } = useDoctors();
  return data?.find((d) => d.userId === me?.user.id);
}

export function useCreateDoctor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateDoctorPayload) => repo.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: doctorKeys.all }),
  });
}

export function useUpdateDoctor(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Parameters<typeof repo.update>[1]) => repo.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: doctorKeys.all }),
  });
}

export function useDeleteDoctor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => repo.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: doctorKeys.all }),
  });
}
