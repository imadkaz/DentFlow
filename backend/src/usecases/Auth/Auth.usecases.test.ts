import { beforeEach, describe, expect, it } from 'vitest';
import { SignupUsecase } from './SignupUsecase';
import { LoginUsecase } from './LoginUsecase';
import { SessionIssuer } from './SessionIssuer';
import { TokenService } from '../../services/TokenService';
import { User } from '../../models/User.model';
import { BillingCycle, Plan } from '../../models/Plan.model';
import { RefreshToken } from '../../models/RefreshToken.model';
import { SubscriptionStatus } from '../../models/Subscription.model';
import { UserRole } from '../../models/ClinicMembership.model';
import { IUserRepository } from '../../repository/interfaces/IUserRepository';
import { IPlanRepository } from '../../repository/interfaces/IPlanRepository';
import { IAccountRepository, NewAccount } from '../../repository/interfaces/IAccountRepository';
import { IMembershipRepository, MembershipView } from '../../repository/interfaces/IMembershipRepository';
import { IRefreshTokenRepository } from '../../repository/interfaces/IRefreshTokenRepository';

class FakeUsers implements IUserRepository {
    users = new Map<string, User>();
    async findByEmail(e: string) { return [...this.users.values()].find((u) => u.getEmail() === e) ?? null; }
    async findById(id: string) { return this.users.get(id) ?? null; }
    async save(u: User) { this.users.set(u.getId(), u); return u; }
    async update(u: User) { return u; }
    async delete() {}
}

const pro = Plan.create({
    id: 'plan-pro', name: 'pro', priceCents: 2900, billingCycle: BillingCycle.MONTHLY,
    maxUsers: 10, maxClinics: 1, createdAt: new Date(),
});

describe('Signup + Login', () => {
    let users: FakeUsers;
    let accounts: NewAccount[];
    let tokens: RefreshToken[];
    let memberships: MembershipView[];
    let plan: Plan | null;
    let signup: SignupUsecase;
    let login: LoginUsecase;

    beforeEach(() => {
        users = new FakeUsers();
        accounts = [];
        tokens = [];
        memberships = [];
        plan = pro;
        const planRepo: IPlanRepository = { findAll: async () => [], findByName: async () => plan };
        const accountRepo: IAccountRepository = {
            registerOwner: async (a) => {
                accounts.push(a);
                await users.save(a.user);
                memberships = [{ clinicId: a.clinic.getId(), clinicName: a.clinic.getName(), role: UserRole.OWNER }];
            },
        };
        const membershipRepo: IMembershipRepository = {
            findByUserId: async () => memberships,
            findByUserAndClinic: async (_u, c) => memberships.find((m) => m.clinicId === c) ?? null,
        };
        const refreshRepo: IRefreshTokenRepository = {
            save: async (t) => { tokens.push(t); },
            rotate: async () => ({ status: 'invalid' }),
            revokeFamilyByTokenHash: async () => {},
        };
        const issuer = new SessionIssuer(new TokenService('test-secret-test-secret-test-secret'), refreshRepo);
        signup = new SignupUsecase(users, planRepo, accountRepo, issuer);
        login = new LoginUsecase(users, membershipRepo, issuer);
    });

    const valid = {
        firstName: 'Imad', lastName: 'K', email: '  Owner@Clinic.COM ', password: 'correct-horse', clinicName: 'Smile',
    };

    it('signup creates owner + 14-day trial on pro and returns tokens', async () => {
        const r = await signup.execute(valid);
        expect(r.accessToken).toBeTruthy();
        expect(r.refreshToken).toBeTruthy();
        expect(r.user.getEmail()).toBe('owner@clinic.com');
        const a = accounts[0];
        expect(a.membership.getRole()).toBe(UserRole.OWNER);
        expect(a.subscription.getStatus()).toBe(SubscriptionStatus.TRIALING);
        expect(a.subscription.getPlanId()).toBe('plan-pro');
        expect(a.user.getPasswordHash()).not.toBe(valid.password);
        // only the hash of the refresh token is stored
        expect(tokens[0].getTokenHash()).not.toBe(r.refreshToken);
    });

    it('rejects duplicate email regardless of case', async () => {
        await signup.execute(valid);
        await expect(signup.execute({ ...valid, email: 'OWNER@clinic.com' })).rejects.toMatchObject({ status: 409 });
    });

    it('rejects bad input with ValidationError and creates nothing', async () => {
        for (const bad of [
            { ...valid, email: 'nope' },
            { ...valid, password: 'short' },
            { ...valid, password: 'x'.repeat(73) },
            { ...valid, firstName: ' ' },
            { ...valid, firstName: 'x'.repeat(81) },
            { ...valid, clinicName: undefined },
        ]) {
            await expect(signup.execute(bad)).rejects.toMatchObject({ name: 'ValidationError' });
        }
        expect(accounts).toHaveLength(0);
    });

    it('fails with a server error when the trial plan is not seeded', async () => {
        plan = null;
        await expect(signup.execute(valid)).rejects.toThrow(/not configured/);
        expect(accounts).toHaveLength(0);
    });

    it('login works with the right password (email case-insensitive)', async () => {
        await signup.execute(valid);
        const r = await login.execute({ email: 'OWNER@clinic.com', password: valid.password });
        expect(r.memberships[0].role).toBe(UserRole.OWNER);
        expect(r.accessToken).toBeTruthy();
    });

    it('login: wrong password and unknown email give the same 401', async () => {
        await signup.execute(valid);
        const wrong = await login.execute({ email: 'owner@clinic.com', password: 'wrong-password' }).catch((e) => e);
        const unknown = await login.execute({ email: 'who@clinic.com', password: 'whatever-1' }).catch((e) => e);
        expect(wrong.status).toBe(401);
        expect(unknown.status).toBe(401);
        expect(wrong.message).toBe(unknown.message);
    });

    it('login: a user without any clinic gets 403', async () => {
        await signup.execute(valid);
        memberships = [];
        await expect(login.execute({ email: 'owner@clinic.com', password: valid.password }))
            .rejects.toMatchObject({ status: 403 });
    });
});
