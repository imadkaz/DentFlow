import { Prisma } from '../generated/prisma/client';
import { ClinicMembership } from '../models/ClinicMembership.model';

export class ClinicMembershipMapper {
    static toPersistence(m: ClinicMembership): Prisma.ClinicMembershipUncheckedCreateInput {
        return {
            id: m.getId(),
            userId: m.getUserId(),
            clinicId: m.getClinicId(),
            role: m.getRole(),
            createdAt: m.getCreatedAt(),
        };
    }
}
