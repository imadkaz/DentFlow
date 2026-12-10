import { describe, it, expect } from 'vitest';
import { GetPlansUsecase } from './GetPlansUsecase';
import { IPlanRepository } from '../../repository/interfaces/IPlanRepository';
import { BillingCycle, Plan } from '../../models/Plan.model';

describe('GetPlansUsecase', () => {
    it('returns whatever the repository returns', async () => {
        const plan = Plan.create({
            id: 'p1', name: 'free', priceCents: 0, billingCycle: BillingCycle.MONTHLY,
            maxUsers: 2, maxClinics: 1, createdAt: new Date(),
        });
        const repo: IPlanRepository = { findAll: async () => [plan], findByName: async () => plan };
        expect(await new GetPlansUsecase(repo).execute()).toEqual([plan]);
    });
});
