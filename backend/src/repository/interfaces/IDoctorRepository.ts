import { Doctor } from '../../models/Doctor.model';
import { ITenantRepository } from './IRepository';

export interface IDoctorRepository extends ITenantRepository<Doctor> {
    findByLicenseNo(licenseNo: string, clinicId: string): Promise<Doctor | null>;
    findByEmail(email: string, clinicId: string): Promise<Doctor | null>;
    /** GLOBAL uniqueness checks (the DB constraints are global, across all clinics). */
    isLicenseNoTaken(licenseNo: string): Promise<boolean>;
    isEmailTaken(email: string): Promise<boolean>;
    findByUserId(userId: string): Promise<Doctor | null>;
    findByClinicId(clinicId: string): Promise<Doctor[]>;
}
