import { Prisma, PrismaClient } from "../generated/prisma/client";
import { ClinicMapper } from "../mapper/Clinic.mapper";
import { ClinicMembershipMapper } from "../mapper/ClinicMembership.mapper";
import { SubscriptionMapper } from "../mapper/Subscription.mapper";
import { UserMapper } from "../mapper/User.mapper";
import { ConflictError } from "../util/exceptions/http/ConflictError";
import { IAccountRepository, NewAccount } from "./interfaces/IAccountRepository";

export class AccountRepository implements IAccountRepository {
    constructor(private readonly prisma: PrismaClient) {}

    async registerOwner({ user, clinic, membership, subscription }: NewAccount): Promise<void> {
        try {
            await this.prisma.$transaction(async (tx) => {
                // Order matters: memberships and subscriptions reference user and clinic.
                await tx.user.create({ data: UserMapper.toPersistence(user) });
                await tx.clinic.create({ data: ClinicMapper.toPersistence(clinic) });
                await tx.clinicMembership.create({ data: ClinicMembershipMapper.toPersistence(membership) });
                await tx.subscription.create({ data: SubscriptionMapper.toPersistence(subscription) });
            }, { maxWait: 10_000, timeout: 20_000 });
        } catch (e) {
            // Two signups with the same email at the same moment both pass the
            // pre-check; the unique index lets only one through.
            if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
                throw new ConflictError('A user with this email already exists');
            }
            throw e;
        }
    }
}
