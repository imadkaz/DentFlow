import { TreatmentStage } from "../../models/TreatmentStage.model";
import { ITenantRepository } from "./IRepository";

export interface ITreatmentStageRepository extends ITenantRepository<TreatmentStage> {
    findByPlanId(planId: string, clinicId: string): Promise<TreatmentStage[]>;
}