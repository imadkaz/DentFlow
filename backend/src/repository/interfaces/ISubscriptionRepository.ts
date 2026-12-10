import { Subscription } from "../../models/Subscription.model";

export interface ISubscriptionRepository {
    findByClinicId(clinicId: string): Promise<Subscription | null>;
}
