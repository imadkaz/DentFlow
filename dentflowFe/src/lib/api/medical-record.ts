import type { MedicalRecord } from "@/types";
import { apiRequest } from "./http";

export const medicalRecordApi = {
  get(patientId: string, clinicId: string) {
    return apiRequest<MedicalRecord>(`/api/patients/${patientId}/medical-record`, {
      clinicId,
    });
  },
  update(patientId: string, body: Record<string, unknown>, clinicId: string) {
    return apiRequest<MedicalRecord>(
      `/api/patients/${patientId}/medical-record`,
      { method: "PUT", body, clinicId },
    );
  },
};