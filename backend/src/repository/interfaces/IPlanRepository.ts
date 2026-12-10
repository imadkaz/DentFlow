import { Plan } from "../../models/Plan.model";

export interface IPlanRepository {
    /** All plans, cheapest first. */
    findAll(): Promise<Plan[]>;
    findByName(name: string): Promise<Plan | null>;
}
