import { MedicalRecord } from "../../models/MedicalRecord.model";
import { ITenantRepository } from "./IRepository";

export interface IMedicalRecord extends ITenantRepository<MedicalRecord>{
    findByPatient(id: string, clinicId: string): Promise<MedicalRecord | null>;
}