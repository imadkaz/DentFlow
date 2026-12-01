import type { TreatmentPlan, TreatmentPlanStage, TreatmentPlanSummary } from "@/types";
import { apiRequest } from "./http";

export const treatmentPlansApi = {
  list(patientId: string, clinicId: string) {
    return apiRequest<TreatmentPlanSummary[]>(
      `/api/patients/${patientId}/treatment-plans`,
      { clinicId },
    );
  },
  create(body: Record<string, unknown>, clinicId: string) {
    return apiRequest<TreatmentPlan>("/api/treatment-plans", {
      method: "POST",
      body,
      clinicId,
    });
  },
  update(id: string, body: Record<string, unknown>, clinicId: string) {
    return apiRequest<TreatmentPlan>(`/api/treatment-plans/${id}`, {
      method: "PATCH",
      body,
      clinicId,
    });
  },
  updateStage(planId: string, stageId: string, body: Record<string, unknown>, clinicId: string) {
    return apiRequest<TreatmentPlanStage>(
      `/api/treatment-plans/${planId}/stages/${stageId}`,
      { method: "PATCH", body, clinicId },
    );
  },
};