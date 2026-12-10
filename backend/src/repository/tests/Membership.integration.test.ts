import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { describe, it, expect, afterAll, vi } from 'vitest';
import { prisma } from '../../db';
import { MembershipRepository } from '../MembershipRepository';
import { SubscriptionRepository } from '../SubscriptionRepository';

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const tag = randomUUID();
const clinicIds: string[] = [];
const userIds: string[] = [];

async function user() {
    const u = await prisma.user.create({ data: { email: `${randomUUID()}@mw-test.local`, passwordHash: 'x', firstName: 'A', lastName: 'B' } });
    userIds.push(u.id);
    return u.id;
}
async function clinic(name: string) {
    const c = await prisma.clinic.create({ data: { name: `${name} ${tag}` } });
    clinicIds.push(c.id);
    return c.id;
}

afterAll(async () => {
    await prisma.clinic.deleteMany({ where: { id: { in: clinicIds } } });
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    await prisma.$disconnect();
});

describe('membership lookup (real DB)', () => {
    it('finds the membership with role and clinic name; null for another clinic', async () => {
        const u = await user();
        const a = await clinic('A');
        const b = await clinic('B');
        await prisma.clinicMembership.create({ data: { userId: u, clinicId: a, role: 'admin' } });
        const repo = new MembershipRepository(prisma);

        expect(await repo.findByUserAndClinic(u, a)).toMatchObject({ clinicId: a, role: 'admin' });
        expect(await repo.findByUserAndClinic(u, b)).toBeNull();
        expect(await repo.findByUserAndClinic(randomUUID(), a)).toBeNull();
    });
});

describe('subscription lookup (real DB)', () => {
    it('returns the clinic subscription or null', async () => {
        const c = await clinic('S');
        const plan = await prisma.plan.findFirstOrThrow();
        await prisma.subscription.create({ data: { clinicId: c, planId: plan.id, status: 'trialing', currentPeriodEnd: new Date(Date.now() + 86_400_000) } });
        const repo = new SubscriptionRepository(prisma);
        const s = await repo.findByClinicId(c);
        expect(s?.isWritable(new Date())).toBe(true);
        expect(await repo.findByClinicId(await clinic('NoSub'))).toBeNull();
    });
});
