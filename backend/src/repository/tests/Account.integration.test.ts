import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { describe, it, expect, afterAll, vi } from 'vitest';
import { prisma } from '../../db';
import { AccountRepository } from '../AccountRepository';
import { MembershipRepository } from '../MembershipRepository';
import { PlanRepository } from '../PlanRepository';
import { RefreshTokenRepository } from '../RefreshTokenRepository';
import { UserRepository } from '../userRepository';
import { SignupUsecase } from '../../usecases/Auth/SignupUsecase';
import { LoginUsecase } from '../../usecases/Auth/LoginUsecase';
import { SessionIssuer } from '../../usecases/Auth/SessionIssuer';
import { TokenService } from '../../services/TokenService';
import { Clinic } from '../../models/Clinic.model';
import { ClinicMembership, UserRole } from '../../models/ClinicMembership.model';
import { Subscription } from '../../models/Subscription.model';
import { User } from '../../models/User.model';

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

/**
 * Needs a real DB with migrations applied AND the plans seed run
 * (npx prisma db seed --config prisma7.config.ts).
 * Every email used here ends with @auth-test.local, so cleanup is exact.
 */
const SUFFIX = '@auth-test.local';
const userRepository = new UserRepository(prisma);
const accountRepository = new AccountRepository(prisma);
const issuer = new SessionIssuer(new TokenService('test-secret-test-secret-test-secret'), new RefreshTokenRepository(prisma));
const signup = new SignupUsecase(userRepository, new PlanRepository(prisma), accountRepository, issuer);
const login = new LoginUsecase(userRepository, new MembershipRepository(prisma), issuer);

const email = () => `u-${randomUUID()}${SUFFIX}`;
const input = (e: string) => ({ firstName: 'A', lastName: 'B', email: e, password: 'correct-horse', clinicName: 'Auth Test Clinic' });

afterAll(async () => {
    const users = await prisma.user.findMany({ where: { email: { endsWith: SUFFIX } }, select: { id: true } });
    const ids = users.map((u) => u.id);
    const clinics = await prisma.clinicMembership.findMany({ where: { userId: { in: ids } }, select: { clinicId: true } });
    await prisma.clinic.deleteMany({ where: { id: { in: clinics.map((c) => c.clinicId) } } }); // cascades membership + subscription
    await prisma.user.deleteMany({ where: { id: { in: ids } } });                              // cascades refresh tokens
    await prisma.$disconnect();
});

describe('signup (real DB)', () => {
    it('creates user, clinic, owner membership, 14-day trial on pro, and a refresh token', async () => {
        const e = email();
        const r = await signup.execute(input(e));

        const user = await prisma.user.findUniqueOrThrow({ where: { email: e } });
        const m = await prisma.clinicMembership.findFirstOrThrow({ where: { userId: user.id } });
        const sub = await prisma.subscription.findUniqueOrThrow({ where: { clinicId: m.clinicId }, include: { plan: true } });
        const tokens = await prisma.refreshToken.findMany({ where: { userId: user.id } });

        expect(m.role).toBe('owner');
        expect(sub.status).toBe('trialing');
        expect(sub.plan.name).toBe('pro');
        const days = (sub.currentPeriodEnd!.getTime() - sub.currentPeriodStart!.getTime()) / 86_400_000;
        expect(days).toBe(14);
        expect(tokens).toHaveLength(1);
        expect(tokens[0].tokenHash).not.toBe(r.refreshToken);
    });

    it('two simultaneous signups with the same email: exactly one wins', async () => {
        const e = email();
        const results = await Promise.allSettled([signup.execute(input(e)), signup.execute(input(e))]);
        expect(results.filter((x) => x.status === 'fulfilled')).toHaveLength(1);
        const rejected = results.find((x) => x.status === 'rejected') as PromiseRejectedResult;
        expect(rejected.reason).toMatchObject({ status: 409 });
        expect(await prisma.user.count({ where: { email: e } })).toBe(1);
    });

    it('is atomic: if the last insert fails, user and clinic are not left behind', async () => {
        const e = email();
        const user = User.create({ id: randomUUID(), firstName: 'A', lastName: 'B', email: e, passwordHash: 'x' });
        const clinic = Clinic.create({ id: randomUUID(), name: 'Orphan Test' });
        const membership = ClinicMembership.create({ id: randomUUID(), userId: user.getId(), clinicId: clinic.getId(), role: UserRole.OWNER });
        // planId does not exist -> the subscription insert (4th) violates its FK
        const subscription = Subscription.startTrial({ id: randomUUID(), clinicId: clinic.getId(), planId: randomUUID(), now: new Date() });

        await expect(accountRepository.registerOwner({ user, clinic, membership, subscription })).rejects.toThrow();

        expect(await prisma.user.count({ where: { email: e } })).toBe(0);
        expect(await prisma.clinic.count({ where: { id: clinic.getId() } })).toBe(0);
    });
});

describe('login (real DB)', () => {
    it('logs in after signup and lists the clinic membership', async () => {
        const e = email();
        await signup.execute(input(e));
        const r = await login.execute({ email: e.toUpperCase(), password: 'correct-horse' });
        expect(r.memberships).toHaveLength(1);
        expect(r.memberships[0]).toMatchObject({ clinicName: 'Auth Test Clinic', role: 'owner' });
        await expect(login.execute({ email: e, password: 'nope-nope-nope' })).rejects.toMatchObject({ status: 401 });
    });
});
