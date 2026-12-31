import { http } from '@/lib/http/client';
import type { Patient, PatientPayload } from '../domain/patient';

export interface PatientRepository {
  list(): Promise<Patient[]>;
  get(id: string): Promise<Patient>;
  create(payload: PatientPayload): Promise<Patient>;
  update(id: string, payload: Partial<PatientPayload>): Promise<Patient>;
  remove(id: string): Promise<void>;
}

export const patientRepository: PatientRepository = {
  list: () => http.get<Patient[]>('/patients'),
  get: (id) => http.get<Patient>(`/patients/${id}`),
  create: (payload) => http.post<Patient>('/patients', payload),
  update: (id, payload) => http.patch<Patient>(`/patients/${id}`, payload),
  remove: (id) => http.delete(`/patients/${id}`),
};
