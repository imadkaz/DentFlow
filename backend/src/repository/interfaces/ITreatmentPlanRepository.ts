import { TreatmentPlan } from "../../models/TreatmentPlan.model";
import { ITenantRepository } from "./IRepository";

export interface ITreatmentPlanRepository extends ITenantRepository<TreatmentPlan>{
    findActiveByPatient(patientId: string): Promise<TreatmentPlan | null>;
    findByPatientId(patientId: string): Promise<TreatmentPlan[]>;
}