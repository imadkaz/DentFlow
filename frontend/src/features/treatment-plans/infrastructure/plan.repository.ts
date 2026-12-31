import { http } from '@/lib/http/client';
import type { TreatmentPlan, TreatmentStage } from '../domain/plan';

export interface PlanPayload {
  patientId?: string;
  doctorId: string;
  treatmentType: string;
  startDate: string;
  endDate?: string;
  totalCost: number;
  status: string;
}

export interface PlanRepository {
  byPatient(patientId: string): Promise<TreatmentPlan[]>;
  create(payload: PlanPayload & { patientId: string }): Promise<TreatmentPlan>;
  update(id: string, payload: Partial<PlanPayload>): Promise<TreatmentPlan>;
  remove(id: string): Promise<void>;
  stages(planId: string): Promise<TreatmentStage[]>;
  addStage(payload: { planId: string; name: string; sequence: number; notes?: string }): Promise<TreatmentStage>;
  completeStage(id: string): Promise<TreatmentStage>;
  removeStage(id: string): Promise<void>;
}

export const planRepository: PlanRepository = {
  byPatient: (patientId) => http.get<TreatmentPlan[]>(`/treatment-plans/patient/${patientId}`),
  create: (payload) => http.post<TreatmentPlan>('/treatment-plans', payload),
  update: (id, payload) => http.put<TreatmentPlan>(`/treatment-plans/${id}`, payload), // PUT, not PATCH
  remove: (id) => http.delete(`/treatment-plans/${id}`),
  stages: (planId) => http.get<TreatmentStage[]>(`/treatment-stages/plan/${planId}`),
  addStage: (payload) => http.post<TreatmentStage>('/treatment-stages', payload),
  completeStage: (id) => http.patch<TreatmentStage>(`/treatment-stages/${id}/complete`),
  removeStage: (id) => http.delete(`/treatment-stages/${id}`),
};
