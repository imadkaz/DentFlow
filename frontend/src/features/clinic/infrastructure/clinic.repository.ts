import { http } from '@/lib/http/client';
import type { Clinic } from '../domain/clinic';

export interface ClinicRepository {
  get(id: string): Promise<Clinic>;
  update(id: string, payload: Partial<Pick<Clinic, 'name' | 'phone' | 'email' | 'currency' | 'logoUrl'>>): Promise<Clinic>;
  updateProfile(userId: string, payload: { firstName: string; lastName: string }): Promise<unknown>;
}

export const clinicRepository: ClinicRepository = {
  get: (id) => http.get<Clinic>(`/clinics/${id}`),
  update: (id, payload) => http.patch<Clinic>(`/clinics/${id}`, payload),
  updateProfile: (userId, payload) => http.patch(`/users/${userId}`, payload),
};
