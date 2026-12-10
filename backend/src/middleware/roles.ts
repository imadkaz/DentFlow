import { UserRole } from '../models/ClinicMembership.model';

/** Who may do what. One place, so the permission table is visible and reviewable. */
export const ALL_STAFF: UserRole[] = [UserRole.OWNER, UserRole.ADMIN, UserRole.DOCTOR, UserRole.RECEPTIONIST];
export const MANAGERS: UserRole[] = [UserRole.OWNER, UserRole.ADMIN];
export const CLINICAL: UserRole[] = [UserRole.OWNER, UserRole.ADMIN, UserRole.DOCTOR];
export const FRONT_DESK: UserRole[] = [UserRole.OWNER, UserRole.ADMIN, UserRole.RECEPTIONIST];
export const OWNER_ONLY: UserRole[] = [UserRole.OWNER];
