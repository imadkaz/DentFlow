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
