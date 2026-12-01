import type { ToothRecord } from "@/types";
import { apiRequest } from "./http";

export const teethApi = {
  list(patientId: string, clinicId: string) {
    return apiRequest<ToothRecord[]>(`/api/patients/${patientId}/teeth`, {
      clinicId,
    });
  },
  upsert(
    patientId: string,
    toothNum: number,
    body: Record<string, unknown>,
    clinicId: string,
  ) {
    return apiRequest<ToothRecord>(
      `/api/patients/${patientId}/teeth/${toothNum}`,
      { method: "PUT", body, clinicId },
    );
  },
};