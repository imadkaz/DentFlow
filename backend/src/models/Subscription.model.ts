import { ValidationError } from "../util/exceptions/http/ValidationError";

export enum SubscriptionStatus {
    TRIALING = "trialing",
    ACTIVE = "active",
    PAST_DUE = "past_due",
    CANCELED = "canceled"
}

/** Product decision (Auth step 3): 14 days, no card. Change here only. */
export const TRIAL_DAYS = 14;

const DAY_MS = 24 * 60 * 60 * 1000;

export interface SubscriptionProps {
    id: string;
    clinicId: string;
    planId: string;
    status: SubscriptionStatus;
    currentPeriodStart: Date | null;
    currentPeriodEnd: Date | null;
    createdAt?: Date;
    updatedAt?: Date;
}

export class Subscription {
    private constructor(
        private readonly id: string,
        private readonly clinicId: string,
        private readonly planId: string,
        private readonly status: SubscriptionStatus,
        private readonly currentPeriodStart: Date | null,
        private readonly currentPeriodEnd: Date | null,
        private readonly createdAt: Date,
        private readonly updatedAt: Date,
    ) {}

    /** Structural: rebuild from storage. */
    static create(props: SubscriptionProps): Subscription {
        if (!Object.values(SubscriptionStatus).includes(props.status)) {
            throw new ValidationError('Invalid subscription status');
        }
        const now = new Date();
        return new Subscription(
            props.id, props.clinicId, props.planId, props.status,
            props.currentPeriodStart, props.currentPeriodEnd,
            props.createdAt ?? now, props.updatedAt ?? now,
        );
    }

    /** Business rule: a new clinic starts a TRIAL_DAYS trial from `now`. */
    static startTrial(props: { id: string; clinicId: string; planId: string; now: Date }): Subscription {
        return Subscription.create({
            id: props.id,
            clinicId: props.clinicId,
            planId: props.planId,
            status: SubscriptionStatus.TRIALING,
            currentPeriodStart: props.now,
            currentPeriodEnd: new Date(props.now.getTime() + TRIAL_DAYS * DAY_MS),
            createdAt: props.now,
            updatedAt: props.now,
        });
    }

    /**
     * Can the clinic WRITE data right now? Business rule behind the subscription gate.
     * trialing: only until the trial ends. active: yes. past_due / canceled: read-only.
     * (Read access is never blocked, so a clinic can always see and export its data.)
     */
    isWritable(now: Date): boolean {
        if (this.status === SubscriptionStatus.ACTIVE) return true;
        if (this.status === SubscriptionStatus.TRIALING) {
            return this.currentPeriodEnd !== null && now < this.currentPeriodEnd;
        }
        return false;
    }

    getId(): string { return this.id; }
    getClinicId(): string { return this.clinicId; }
    getPlanId(): string { return this.planId; }
    getStatus(): SubscriptionStatus { return this.status; }
    getCurrentPeriodStart(): Date | null { return this.currentPeriodStart; }
    getCurrentPeriodEnd(): Date | null { return this.currentPeriodEnd; }
    getCreatedAt(): Date { return this.createdAt; }
    getUpdatedAt(): Date { return this.updatedAt; }
}
