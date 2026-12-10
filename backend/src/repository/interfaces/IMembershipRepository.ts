import { UserRole } from "../../models/ClinicMembership.model";

/** Read model for "which clinics can this user enter, and as what". */
export interface MembershipView {
    clinicId: string;
    clinicName: string;
    role: UserRole;
}

export interface IMembershipRepository {
    findByUserId(userId: string): Promise<MembershipView[]>;
}
