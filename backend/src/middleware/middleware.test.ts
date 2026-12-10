import { describe, expect, it } from 'vitest';
import { Request } from 'express';
import { authenticate } from './authenticate';
import { authorize } from './authorize';
import { requireActiveSubscription } from './requireActiveSubscription';
import { TokenService } from '../services/TokenService';
import { UserRole } from '../models/ClinicMembership.model';
import { Subscription, SubscriptionStatus } from '../models/Subscription.model';
import { IMembershipRepository, MembershipView } from '../repository/interfaces/IMembershipRepository';

const tokens = new TokenService('test-secret-test-secret-test-secret');

// Runs a middleware and returns what it passed to next() (undefined = passed).
async function run(mw: ReturnType<typeof authenticate>, req: Partial<Request> & { headers?: Record<string, string> }) {
    const headers = Object.fromEntries(Object.entries(req.headers ?? {}).map(([k, v]) => [k.toLowerCase(), v]));
    const fake = { method: 'GET', ...req, header: (n: string) => headers[n.toLowerCase()] } as unknown as Request;
    let err: unknown;
    await new Promise<void>((resolve) => {
        const r = mw(fake, {} as never, (e?: unknown) => { err = e; resolve(); });
        if (r instanceof Promise) r.then(() => resolve());
    });
    return { err: err as { status?: number; name?: string } | undefined, req: fake };
}

const memberships = (list: Array<MembershipView & { userId: string }>): IMembershipRepository => ({
    findByUserId: async (u) => list.filter((m) => m.userId === u),
    findByUserAndClinic: async (u, c) => list.find((m) => m.userId === u && m.clinicId === c) ?? null,
});
const m = (userId: string, clinicId: string, role = UserRole.DOCTOR) => ({ userId, clinicId, clinicName: clinicId, role });

describe('authenticate', () => {
    const bearer = (u: string) => ({ authorization: `Bearer ${tokens.signAccessToken(u)}` });

    it('401 without a token, with garbage, or with a non-Bearer scheme', async () => {
        const mw = authenticate(tokens, memberships([m('u1', 'c1')]));
        expect((await run(mw, {})).err?.status).toBe(401);
        expect((await run(mw, { headers: { authorization: 'Bearer nope' } })).err?.status).toBe(401);
        expect((await run(mw, { headers: { authorization: `Basic ${tokens.signAccessToken('u1')}` } })).err?.status).toBe(401);
    });

    it('sets req.auth from the DB membership (role comes from the DB, not the client)', async () => {
        const mw = authenticate(tokens, memberships([m('u1', 'c1', UserRole.ADMIN)]));
        const { err, req } = await run(mw, { headers: { ...bearer('u1'), 'x-clinic-id': 'c1' } });
        expect(err).toBeUndefined();
        expect(req.auth).toEqual({ userId: 'u1', clinicId: 'c1', role: UserRole.ADMIN });
    });

    it('403 for a clinic the user is not a member of (tenant isolation)', async () => {
        const mw = authenticate(tokens, memberships([m('u1', 'c1'), m('u2', 'c2')]));
        const { err, req } = await run(mw, { headers: { ...bearer('u1'), 'x-clinic-id': 'c2' } });
        expect(err?.status).toBe(403);
        expect(req.auth).toBeUndefined();
    });

    it('without the header: uses the only clinic; 400 if several; 403 if none', async () => {
        const one = authenticate(tokens, memberships([m('u1', 'c1')]));
        expect((await run(one, { headers: bearer('u1') })).req.auth?.clinicId).toBe('c1');

        const many = authenticate(tokens, memberships([m('u1', 'c1'), m('u1', 'c2')]));
        expect((await run(many, { headers: bearer('u1') })).err?.name).toBe('ValidationError');

        const none = authenticate(tokens, memberships([]));
        expect((await run(none, { headers: bearer('u1') })).err?.status).toBe(403);
    });
});

describe('authorize', () => {
    const withRole = (role?: UserRole) => ({ auth: role ? { userId: 'u', clinicId: 'c', role } : undefined });
    it('allows listed roles, 403 otherwise, 401 without auth', async () => {
        const mw = authorize(UserRole.OWNER, UserRole.ADMIN);
        expect((await run(mw, withRole(UserRole.ADMIN))).err).toBeUndefined();
        expect((await run(mw, withRole(UserRole.RECEPTIONIST))).err?.status).toBe(403);
        expect((await run(mw, withRole())).err?.status).toBe(401);
    });
});

describe('requireActiveSubscription', () => {
    const auth = { userId: 'u', clinicId: 'c', role: UserRole.OWNER };
    const sub = (status: SubscriptionStatus, end: Date | null) =>
        Subscription.create({ id: 's', clinicId: 'c', planId: 'p', status, currentPeriodStart: new Date('2030-01-01'), currentPeriodEnd: end });
    const gate = (s: Subscription | null, now = '2030-01-10') =>
        requireActiveSubscription({ findByClinicId: async () => s }, () => new Date(now));

    it('reads always pass, even with an expired trial', async () => {
        const mw = gate(sub(SubscriptionStatus.TRIALING, new Date('2030-01-05')));
        expect((await run(mw, { method: 'GET', auth })).err).toBeUndefined();
    });
    it('writes pass during a live trial and when active', async () => {
        expect((await run(gate(sub(SubscriptionStatus.TRIALING, new Date('2030-01-15'))), { method: 'POST', auth })).err).toBeUndefined();
        expect((await run(gate(sub(SubscriptionStatus.ACTIVE, null)), { method: 'PATCH', auth })).err).toBeUndefined();
    });
    it('writes get 402 when the trial is over, past_due, canceled, or there is no subscription', async () => {
        for (const s of [
            sub(SubscriptionStatus.TRIALING, new Date('2030-01-05')),
            sub(SubscriptionStatus.PAST_DUE, null),
            sub(SubscriptionStatus.CANCELED, null),
            null,
        ]) {
            expect((await run(gate(s), { method: 'POST', auth })).err?.status).toBe(402);
        }
    });
});
