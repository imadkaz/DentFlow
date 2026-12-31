import { http } from '@/lib/http/client';
import type { Appointment, AppointmentPayload } from '../domain/appointment';

export interface AppointmentRepository {
  byDoctor(doctorId: string): Promise<Appointment[]>;
  byPatient(patientId: string): Promise<Appointment[]>;
  create(payload: AppointmentPayload): Promise<Appointment>;
  update(id: string, payload: Partial<AppointmentPayload>): Promise<Appointment>;
  remove(id: string): Promise<void>;
}

export const appointmentRepository: AppointmentRepository = {
  byDoctor: (doctorId) => http.get<Appointment[]>(`/appointments/doctor/${doctorId}`),
  byPatient: (patientId) => http.get<Appointment[]>(`/appointments/patient/${patientId}`),
  create: (payload) => http.post<Appointment>('/appointments', payload),
  update: (id, payload) => http.patch<Appointment>(`/appointments/${id}`, payload),
  remove: (id) => http.delete(`/appointments/${id}`),
};
