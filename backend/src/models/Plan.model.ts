import { ValidationError } from "../util/exceptions/http/ValidationError";

export enum BillingCycle {
    MONTHLY = "monthly",
    YEARLY = "yearly"
}

export interface PlanProps {
    id: string;
    name: string;
    priceCents: number;
    billingCycle: BillingCycle;
    maxUsers: number | null; // null = unlimited
    maxClinics: number;
    createdAt: Date;
}

/**
 * A subscription tier (free / pro / enterprise). Read-only reference data:
 * plans are created by the seed, not through the API.
 */
export class Plan {
    private constructor(
        private readonly id: string,
        private readonly name: string,
        private readonly priceCents: number,
        private readonly billingCycle: BillingCycle,
        private readonly maxUsers: number | null,
        private readonly maxClinics: number,
        private readonly createdAt: Date,
    ) {}

    static create(props: PlanProps): Plan {
        const name = props.name?.trim();
        if (!name || name.length > 50) {
            throw new ValidationError('Plan name is required (max 50 characters)');
        }
        if (!Number.isInteger(props.priceCents) || props.priceCents < 0) {
            throw new ValidationError('Plan price must be a non-negative integer (cents)');
        }
        if (!Object.values(BillingCycle).includes(props.billingCycle)) {
            throw new ValidationError('Invalid billing cycle');
        }
        if (props.maxUsers !== null && (!Number.isInteger(props.maxUsers) || props.maxUsers < 1)) {
            throw new ValidationError('maxUsers must be null (unlimited) or a positive integer');
        }
        if (!Number.isInteger(props.maxClinics) || props.maxClinics < 1) {
            throw new ValidationError('maxClinics must be a positive integer');
        }
        return new Plan(
            props.id, name, props.priceCents, props.billingCycle,
            props.maxUsers, props.maxClinics, props.createdAt,
        );
    }

    getId(): string { return this.id; }
    getName(): string { return this.name; }
    getPriceCents(): number { return this.priceCents; }
    getBillingCycle(): BillingCycle { return this.billingCycle; }
    getMaxUsers(): number | null { return this.maxUsers; }
    getMaxClinics(): number { return this.maxClinics; }
    getCreatedAt(): Date { return this.createdAt; }
}
