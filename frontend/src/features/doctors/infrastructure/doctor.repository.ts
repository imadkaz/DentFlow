import { http } from '@/lib/http/client';
import type { CreateDoctorPayload, Doctor } from '../domain/doctor';

export interface DoctorRepository {
  list(): Promise<Doctor[]>;
  create(payload: CreateDoctorPayload): Promise<Doctor>;
  /** The backend only updates these four fields. */
  update(id: string, payload: Partial<Pick<Doctor, 'name' | 'specialty' | 'phone' | 'email'>>): Promise<Doctor>;
  remove(id: string): Promise<void>;
}

export const doctorRepository: DoctorRepository = {
  list: () => http.get<Doctor[]>('/doctors'),
  create: (payload) => http.post<Doctor>('/doctors', payload),
  update: (id, payload) => http.patch<Doctor>(`/doctors/${id}`, payload),
  remove: (id) => http.delete(`/doctors/${id}`),
};
