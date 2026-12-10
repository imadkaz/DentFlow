import { Prisma, Subscription as PrismaSubscription } from '../generated/prisma/client';
import { Subscription, SubscriptionStatus } from '../models/Subscription.model';

export class SubscriptionMapper {
    static toDomain(raw: PrismaSubscription): Subscription {
        return Subscription.create({
            id: raw.id,
            clinicId: raw.clinicId,
            planId: raw.planId,
            status: raw.status as SubscriptionStatus,
            currentPeriodStart: raw.currentPeriodStart,
            currentPeriodEnd: raw.currentPeriodEnd,
            createdAt: raw.createdAt,
            updatedAt: raw.updatedAt,
        });
    }

    static toPersistence(s: Subscription): Prisma.SubscriptionUncheckedCreateInput {
        return {
            id: s.getId(),
            clinicId: s.getClinicId(),
            planId: s.getPlanId(),
            status: s.getStatus(),
            currentPeriodStart: s.getCurrentPeriodStart(),
            currentPeriodEnd: s.getCurrentPeriodEnd(),
            createdAt: s.getCreatedAt(),
            updatedAt: s.getUpdatedAt(),
        };
    }
}
