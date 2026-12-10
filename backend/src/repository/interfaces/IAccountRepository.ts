import { Clinic } from "../../models/Clinic.model";
import { ClinicMembership } from "../../models/ClinicMembership.model";
import { Subscription } from "../../models/Subscription.model";
import { User } from "../../models/User.model";

export interface NewAccount {
    user: User;
    clinic: Clinic;
    membership: ClinicMembership;
    subscription: Subscription;
}

export interface IAccountRepository {
    /**
     * Creates user + clinic + owner membership + trial subscription in ONE
     * transaction: all four exist or none do.
     * Rejects with ConflictError if the email is already taken (also under a race).
     */
    registerOwner(account: NewAccount): Promise<void>;
}
