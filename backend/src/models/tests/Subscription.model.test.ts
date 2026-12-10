import { describe, it, expect } from 'vitest';
import { Subscription, SubscriptionStatus, TRIAL_DAYS } from '../Subscription.model';

describe('Subscription.startTrial', () => {
    it('is trialing for exactly 14 days from now', () => {
        const now = new Date('2030-01-01T10:00:00Z');
        const s = Subscription.startTrial({ id: 's1', clinicId: 'c1', planId: 'p1', now });
        expect(TRIAL_DAYS).toBe(14);
        expect(s.getStatus()).toBe(SubscriptionStatus.TRIALING);
        expect(s.getCurrentPeriodStart()).toEqual(now);
        expect(s.getCurrentPeriodEnd()).toEqual(new Date('2030-01-15T10:00:00Z'));
    });
});

describe('Subscription.isWritable', () => {
    const start = new Date('2030-01-01T00:00:00Z');
    const mk = (status: SubscriptionStatus, end: Date | null) =>
        Subscription.create({ id: 's', clinicId: 'c', planId: 'p', status, currentPeriodStart: start, currentPeriodEnd: end });

    it('trialing is writable until the trial ends, not after', () => {
        const s = Subscription.startTrial({ id: 's', clinicId: 'c', planId: 'p', now: start });
        expect(s.isWritable(new Date('2030-01-14T23:59:59Z'))).toBe(true);
        expect(s.isWritable(new Date('2030-01-15T00:00:00Z'))).toBe(false);
    });
    it('trialing without an end date is not writable (defensive)', () => {
        expect(mk(SubscriptionStatus.TRIALING, null).isWritable(start)).toBe(false);
    });
    it('active is writable; past_due and canceled are read-only', () => {
        expect(mk(SubscriptionStatus.ACTIVE, null).isWritable(start)).toBe(true);
        expect(mk(SubscriptionStatus.PAST_DUE, null).isWritable(start)).toBe(false);
        expect(mk(SubscriptionStatus.CANCELED, null).isWritable(start)).toBe(false);
    });
});
