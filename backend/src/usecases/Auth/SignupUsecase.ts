import bcrypt from 'bcrypt';
import { randomUUID } from 'node:crypto';
import { Clinic } from "../../models/Clinic.model";
import { ClinicMembership, UserRole } from "../../models/ClinicMembership.model";
import { Subscription } from "../../models/Subscription.model";
import { User } from "../../models/User.model";
import { IAccountRepository } from "../../repository/interfaces/IAccountRepository";
import { IPlanRepository } from "../../repository/interfaces/IPlanRepository";
import { IUserRepository } from "../../repository/interfaces/IUserRepository";
import { ConflictError } from "../../util/exceptions/http/ConflictError";
import { ValidationError } from "../../util/exceptions/http/ValidationError";
import { assertValidPassword, BCRYPT_COST } from "../../util/password";
import { AuthResult, SessionIssuer } from "./SessionIssuer";

/** Every new clinic starts its trial on this plan (decision: pro, full features). */
export const TRIAL_PLAN_NAME = 'pro';

export interface SignupInput {
    firstName: unknown;
    lastName: unknown;
    email: unknown;
    password: unknown;
    clinicName: unknown;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email: unknown): string {
    if (typeof email !== 'string') throw new ValidationError('email is required');
    const value = email.trim().toLowerCase();
    if (value.length === 0 || value.length > 120 || !EMAIL_RE.test(value)) {
        throw new ValidationError('A valid email is required (max 120 characters)');
    }
    return value;
}

function requireText(value: unknown, field: string, max: number): string {
    if (typeof value !== 'string' || value.trim().length === 0) {
        throw new ValidationError(`${field} is required`);
    }
    const trimmed = value.trim();
    if (trimmed.length > max) {
        throw new ValidationError(`${field} must be at most ${max} characters`);
    }
    return trimmed;
}

export class SignupUsecase {
    constructor(
        private readonly userRepository: IUserRepository,
        private readonly planRepository: IPlanRepository,
        private readonly accountRepository: IAccountRepository,
        private readonly sessionIssuer: SessionIssuer,
    ) {}

    async execute(input: SignupInput): Promise<AuthResult> {
        // 1. Validate everything first (cheap, no DB, no bcrypt).
        const email = normalizeEmail(input.email);
        const firstName = requireText(input.firstName, 'firstName', 80); // users.firstName is VarChar(80)
        const lastName = requireText(input.lastName, 'lastName', 80);
        const clinicName = requireText(input.clinicName, 'clinicName', 120);
        assertValidPassword(input.password);

        // 2. Friendly early check. The unique index in the repository is the real guard.
        if (await this.userRepository.findByEmail(email)) {
            throw new ConflictError('A user with this email already exists');
        }

        const plan = await this.planRepository.findByName(TRIAL_PLAN_NAME);
        if (!plan) {
            // Server misconfiguration (seed not run), not the client's fault -> 500.
            throw new Error(`Trial plan "${TRIAL_PLAN_NAME}" is not configured. Run the seed.`);
        }

        // 3. Build the four objects. Nothing is saved yet.
        const now = new Date();
        const user = User.create({
            id: randomUUID(), firstName, lastName, email,
            passwordHash: await bcrypt.hash(input.password, BCRYPT_COST),
        });
        const clinic = Clinic.create({ id: randomUUID(), name: clinicName });
        const membership = ClinicMembership.create({
            id: randomUUID(), userId: user.getId(), clinicId: clinic.getId(), role: UserRole.OWNER,
        });
        const subscription = Subscription.startTrial({
            id: randomUUID(), clinicId: clinic.getId(), planId: plan.getId(), now,
        });

        // 4. One transaction: all four rows or nothing.
        await this.accountRepository.registerOwner({ user, clinic, membership, subscription });

        return this.sessionIssuer.issue(user, [
            { clinicId: clinic.getId(), clinicName: clinic.getName(), role: UserRole.OWNER },
        ]);
    }
}
