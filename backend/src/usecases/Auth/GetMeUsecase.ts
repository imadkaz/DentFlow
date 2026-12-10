import { AuthContext } from "../../middleware/authenticate";
import { Subscription } from "../../models/Subscription.model";
import { User } from "../../models/User.model";
import { IMembershipRepository, MembershipView } from "../../repository/interfaces/IMembershipRepository";
import { ISubscriptionRepository } from "../../repository/interfaces/ISubscriptionRepository";
import { IUserRepository } from "../../repository/interfaces/IUserRepository";
import { UnauthorizedError } from "../../util/exceptions/http/UnauthorizedError";

export interface MeResult {
    user: User;
    current: { clinicId: string; role: string };
    memberships: MembershipView[];
    subscription: Subscription | null;
    writable: boolean;
}

/** What the frontend loads at startup: who am I, where, and is the clinic still allowed to write. */
export class GetMeUsecase {
    constructor(
        private readonly userRepository: IUserRepository,
        private readonly membershipRepository: IMembershipRepository,
        private readonly subscriptionRepository: ISubscriptionRepository,
    ) {}

    async execute(auth: AuthContext, now: Date = new Date()): Promise<MeResult> {
        const user = await this.userRepository.findById(auth.userId);
        if (!user) throw new UnauthorizedError(); // token outlived the account
        const [memberships, subscription] = await Promise.all([
            this.membershipRepository.findByUserId(auth.userId),
            this.subscriptionRepository.findByClinicId(auth.clinicId),
        ]);
        return {
            user,
            current: { clinicId: auth.clinicId, role: auth.role },
            memberships,
            subscription,
            writable: subscription?.isWritable(now) ?? false,
        };
    }
}
