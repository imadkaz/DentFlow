import { http } from '@/lib/http/client';
import { isApiError } from '@/lib/http/errors';
import type { MedicalRecord, Surface, ToothRecord, ToothStatus } from '../domain/clinical';

export interface MedicalRecordPayload {
  allergies: string[];
  conditions: string[];
  medications: string[];
  bloodType?: string;
  notes?: string;
}

export interface ClinicalRepository {
  getMedicalRecord(patientId: string): Promise<MedicalRecord | null>;
  createMedicalRecord(patientId: string, payload: MedicalRecordPayload): Promise<MedicalRecord>;
  updateMedicalRecord(id: string, payload: MedicalRecordPayload): Promise<MedicalRecord>;
  listTeeth(patientId: string): Promise<ToothRecord[]>;
  saveTooth(
    patientId: string,
    num: number,
    payload: { status?: ToothStatus; surfaces?: Surface[]; notes?: string },
  ): Promise<ToothRecord>;
}

export const clinicalRepository: ClinicalRepository = {
  // "No record yet" is a normal state, not an error.
  async getMedicalRecord(patientId) {
    try {
      return await http.get<MedicalRecord>(`/medical-records/patient/${patientId}`);
    } catch (e) {
      if (isApiError(e) && e.isNotFound) return null;
      throw e;
    }
  },
  createMedicalRecord: (patientId, payload) => http.post<MedicalRecord>('/medical-records', { patientId, ...payload }),
  updateMedicalRecord: (id, payload) => http.patch<MedicalRecord>(`/medical-records/${id}`, payload),
  listTeeth: (patientId) => http.get<ToothRecord[]>(`/patients/${patientId}/teeth`),
  saveTooth: (patientId, num, payload) => http.put<ToothRecord>(`/patients/${patientId}/teeth/${num}`, payload),
};
