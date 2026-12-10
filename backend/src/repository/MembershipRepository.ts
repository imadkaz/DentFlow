import { PrismaClient } from "../generated/prisma/client";
import { UserRole } from "../models/ClinicMembership.model";
import { IMembershipRepository, MembershipView } from "./interfaces/IMembershipRepository";

export class MembershipRepository implements IMembershipRepository {
    constructor(private readonly prisma: PrismaClient) {}

    async findByUserId(userId: string): Promise<MembershipView[]> {
        const rows = await this.prisma.clinicMembership.findMany({
            where: { userId },
            include: { clinic: { select: { name: true } } },
            orderBy: { createdAt: 'asc' },
        });
        return rows.map((r) => ({
            clinicId: r.clinicId,
            clinicName: r.clinic.name,
            role: r.role as UserRole,
        }));
    }

    async findByUserAndClinic(userId: string, clinicId: string): Promise<MembershipView | null> {
        const r = await this.prisma.clinicMembership.findUnique({
            where: { userId_clinicId: { userId, clinicId } },
            include: { clinic: { select: { name: true } } },
        });
        return r ? { clinicId: r.clinicId, clinicName: r.clinic.name, role: r.role as UserRole } : null;
    }
}
