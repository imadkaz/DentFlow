import type { Paginated, PatientDetail, PatientListItem } from "@/types";
import { apiRequest } from "./http";

export type PatientListParams = {
  q?: string;
  status?: string;
  sort?: string;
  page?: number;
  page_size?: number;
};

export const patientsApi = {
  list(params: PatientListParams, clinicId: string) {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "") search.set(k, String(v));
    });
    return apiRequest<Paginated<PatientListItem>>(
      `/api/patients?${search.toString()}`,
      { clinicId },
    );
  },
  get(id: string, clinicId: string) {
    return apiRequest<PatientDetail>(`/api/patients/${id}`, { clinicId });
  },
  create(body: Record<string, unknown>, clinicId: string) {
    return apiRequest<PatientDetail>("/api/patients", {
      method: "POST",
      body,
      clinicId,
    });
  },
  update(id: string, body: Record<string, unknown>, clinicId: string) {
    return apiRequest<PatientDetail>(`/api/patients/${id}`, {
      method: "PATCH",
      body,
      clinicId,
    });
  },
  archive(id: string, clinicId: string) {
    return apiRequest<{ ok: boolean }>(`/api/patients/${id}`, {
      method: "DELETE",
      clinicId,
    });
  },
};