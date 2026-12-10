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
import { RefreshUsecase } from '../../usecases/Auth/RefreshUsecase';
import { LogoutUsecase } from '../../usecases/Auth/LogoutUsecase';
import { SessionIssuer } from '../../usecases/Auth/SessionIssuer';
import { TokenService } from '../../services/TokenService';

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

/**
 * Rotation + reuse detection against a real DB (the concurrency case cannot be faked).
 * Needs migrations applied and the plans seed run. Emails end with @refresh-test.local.
 */
const SUFFIX = '@refresh-test.local';
const tokenService = new TokenService('test-secret-test-secret-test-secret');
const refreshRepo = new RefreshTokenRepository(prisma);
const userRepo = new UserRepository(prisma);
const issuer = new SessionIssuer(tokenService, refreshRepo);
const signup = new SignupUsecase(userRepo, new PlanRepository(prisma), new AccountRepository(prisma), issuer);
const login = new LoginUsecase(userRepo, new MembershipRepository(prisma), issuer);
const refresh = new RefreshUsecase(tokenService, refreshRepo);
const logout = new LogoutUsecase(refreshRepo);

async function newSession() {
    const email = `u-${randomUUID()}${SUFFIX}`;
    const s = await signup.execute({ firstName: 'A', lastName: 'B', email, password: 'correct-horse', clinicName: 'Refresh Test' });
    return { email, userId: s.user.getId(), refreshToken: s.refreshToken };
}
const activeCount = (userId: string) => prisma.refreshToken.count({ where: { userId, revokedAt: null } });

afterAll(async () => {
    const users = await prisma.user.findMany({ where: { email: { endsWith: SUFFIX } }, select: { id: true } });
    const ids = users.map((u) => u.id);
    const m = await prisma.clinicMembership.findMany({ where: { userId: { in: ids } }, select: { clinicId: true } });
    await prisma.clinic.deleteMany({ where: { id: { in: m.map((x) => x.clinicId) } } });
    await prisma.user.deleteMany({ where: { id: { in: ids } } });
    await prisma.$disconnect();
});

describe('refresh rotation (real DB)', () => {
    it('rotates: old token dies, new one works, same family, one active token', async () => {
        const s = await newSession();
        const r1 = await refresh.execute({ refreshToken: s.refreshToken });
        expect(r1.refreshToken).not.toBe(s.refreshToken);
        expect(tokenService.verifyAccessToken(r1.accessToken).userId).toBe(s.userId);

        const rows = await prisma.refreshToken.findMany({ where: { userId: s.userId } });
        expect(new Set(rows.map((r) => r.familyId)).size).toBe(1);
        expect(rows.filter((r) => !r.revokedAt)).toHaveLength(1);

        const r2 = await refresh.execute({ refreshToken: r1.refreshToken });
        expect(r2.refreshToken).not.toBe(r1.refreshToken);
    });

    it('reuse of an old token revokes the whole family, including the newest token', async () => {
        const s = await newSession();
        const r1 = await refresh.execute({ refreshToken: s.refreshToken });
        // attacker (or stale client) replays the first token
        await expect(refresh.execute({ refreshToken: s.refreshToken })).rejects.toMatchObject({ status: 401 });
        expect(await activeCount(s.userId)).toBe(0);
        // the legitimate newest token is dead too: the user must log in again
        await expect(refresh.execute({ refreshToken: r1.refreshToken })).rejects.toMatchObject({ status: 401 });
    });

    it('two simultaneous refreshes with the same token: exactly one wins, family is revoked', async () => {
        const s = await newSession();
        const results = await Promise.allSettled([
            refresh.execute({ refreshToken: s.refreshToken }),
            refresh.execute({ refreshToken: s.refreshToken }),
        ]);
        expect(results.filter((x) => x.status === 'fulfilled')).toHaveLength(1);
        const rejected = results.find((x) => x.status === 'rejected') as PromiseRejectedResult;
        expect(rejected.reason).toMatchObject({ status: 401 });
        expect(await activeCount(s.userId)).toBe(0); // reuse detected -> nothing left alive
    });

    it('expired token -> 401 and it is not rotated', async () => {
        const s = await newSession();
        await prisma.refreshToken.updateMany({ where: { userId: s.userId }, data: { expiresAt: new Date(Date.now() - 1000) } });
        await expect(refresh.execute({ refreshToken: s.refreshToken })).rejects.toMatchObject({ status: 401 });
        expect(await prisma.refreshToken.count({ where: { userId: s.userId } })).toBe(1);
    });

    it('unknown token -> 401', async () => {
        await expect(refresh.execute({ refreshToken: 'definitely-not-a-token' })).rejects.toMatchObject({ status: 401 });
    });
});

describe('logout (real DB)', () => {
    it('kills the session: the token and its rotated successors stop working', async () => {
        const s = await newSession();
        const r1 = await refresh.execute({ refreshToken: s.refreshToken });
        await logout.execute({ refreshToken: r1.refreshToken });
        expect(await activeCount(s.userId)).toBe(0);
        await expect(refresh.execute({ refreshToken: r1.refreshToken })).rejects.toMatchObject({ status: 401 });
    });

    it('is idempotent and accepts unknown tokens', async () => {
        const s = await newSession();
        await logout.execute({ refreshToken: s.refreshToken });
        await logout.execute({ refreshToken: s.refreshToken });
        await logout.execute({ refreshToken: 'unknown' });
    });

    it('only ends THIS login: another device (another family) stays alive', async () => {
        const s = await newSession();
        const other = await login.execute({ email: s.email, password: 'correct-horse' }); // second device
        await logout.execute({ refreshToken: s.refreshToken });
        expect(await activeCount(s.userId)).toBe(1);
        await expect(refresh.execute({ refreshToken: other.refreshToken })).resolves.toBeTruthy();
    });
});
