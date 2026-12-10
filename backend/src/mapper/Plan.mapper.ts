import { Plan as PrismaPlan } from '../generated/prisma/client';
import { BillingCycle, Plan } from '../models/Plan.model';

export class PlanMapper {
    static toDomain(raw: PrismaPlan): Plan {
        return Plan.create({
            id: raw.id,
            name: raw.name,
            priceCents: raw.priceCents,
            billingCycle: raw.billingCycle as BillingCycle,
            maxUsers: raw.maxUsers,
            maxClinics: raw.maxClinics,
            createdAt: raw.createdAt,
        });
    }
}
