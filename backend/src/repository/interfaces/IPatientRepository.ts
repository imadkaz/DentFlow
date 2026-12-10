import { Patient } from "../../models/Patient.model";
import { ITenantRepository } from "./IRepository";

export interface IPatientRepository extends ITenantRepository<Patient>{
    findByName(name: string, clinicId: string): Promise<Patient[]>;
    findByClinicId(clinicId: string): Promise<Patient[]>;
}   