import { Prisma } from '../generated/prisma/client';
import { Subscription } from '../models/Subscription.model';

export class SubscriptionMapper {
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
