import { PrismaClient } from "../generated/prisma/client";
import { SubscriptionMapper } from "../mapper/Subscription.mapper";
import { Subscription } from "../models/Subscription.model";
import { ISubscriptionRepository } from "./interfaces/ISubscriptionRepository";

export class SubscriptionRepository implements ISubscriptionRepository {
    constructor(private readonly prisma: PrismaClient) {}

    async findByClinicId(clinicId: string): Promise<Subscription | null> {
        const raw = await this.prisma.subscription.findUnique({ where: { clinicId } });
        return raw ? SubscriptionMapper.toDomain(raw) : null;
    }
}
