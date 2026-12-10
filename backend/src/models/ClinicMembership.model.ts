import { ValidationError } from "../util/exceptions/http/ValidationError";

export enum UserRole {
    OWNER = "owner",
    ADMIN = "admin",
    DOCTOR = "doctor",
    RECEPTIONIST = "receptionist"
}

interface ClinicMembershipProps {
    id: string;
    userId: string;
    clinicId: string;
    role: UserRole;
    createdAt?: Date;
}

export class ClinicMembership {
    private constructor(
        private readonly id: string,
        private readonly userId: string,
        private readonly clinicId: string,
        private readonly role: UserRole,
        private readonly createdAt: Date,
    ) {}

    static create(props: ClinicMembershipProps): ClinicMembership {
        if (!Object.values(UserRole).includes(props.role)) {
            throw new ValidationError('Invalid role');
        }
        return new ClinicMembership(
            props.id, props.userId, props.clinicId, props.role, props.createdAt ?? new Date(),
        );
    }

    getId(): string { return this.id; }
    getUserId(): string { return this.userId; }
    getClinicId(): string { return this.clinicId; }
    getRole(): UserRole { return this.role; }
    getCreatedAt(): Date { return this.createdAt; }
}
