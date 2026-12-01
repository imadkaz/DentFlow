import type { DashboardSummary } from "@/types";
import { apiRequest } from "./http";

export const dashboardApi = {
  summary(clinicId: string, doctorId?: string) {
    const q = doctorId ? `?doctor_id=${doctorId}` : "";
    return apiRequest<DashboardSummary>(`/api/dashboard/summary${q}`, {
      clinicId,
    });
  },
};