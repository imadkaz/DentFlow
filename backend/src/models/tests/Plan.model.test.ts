import { describe, it, expect } from 'vitest';
import { BillingCycle, Plan } from '../Plan.model';

const base = {
    id: 'p1', name: 'pro', priceCents: 2900, billingCycle: BillingCycle.MONTHLY,
    maxUsers: 10, maxClinics: 1, createdAt: new Date('2030-01-01'),
};

describe('Plan.create', () => {
    it('builds a valid plan and trims the name', () => {
        const p = Plan.create({ ...base, name: '  pro ' });
        expect(p.getName()).toBe('pro');
        expect(p.getPriceCents()).toBe(2900);
    });
    it('allows a free plan and unlimited users', () => {
        const p = Plan.create({ ...base, priceCents: 0, maxUsers: null });
        expect(p.getMaxUsers()).toBeNull();
    });
    it('rejects empty or too long name', () => {
        expect(() => Plan.create({ ...base, name: '  ' })).toThrow();
        expect(() => Plan.create({ ...base, name: 'x'.repeat(51) })).toThrow();
    });
    it('rejects negative or fractional price', () => {
        expect(() => Plan.create({ ...base, priceCents: -1 })).toThrow();
        expect(() => Plan.create({ ...base, priceCents: 9.5 })).toThrow();
    });
    it('rejects bad limits', () => {
        expect(() => Plan.create({ ...base, maxUsers: 0 })).toThrow();
        expect(() => Plan.create({ ...base, maxClinics: 0 })).toThrow();
    });
    it('rejects unknown billing cycle', () => {
        expect(() => Plan.create({ ...base, billingCycle: 'weekly' as BillingCycle })).toThrow();
    });
});
