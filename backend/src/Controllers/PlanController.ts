import { Request, Response } from "express";
import { Plan } from "../models/Plan.model";
import { GetPlansUsecase } from "../usecases/Plan/GetPlansUsecase";

export class PlanController {
    constructor(private readonly getPlansUsecase: GetPlansUsecase) {}

    getPlans = async (_req: Request, res: Response) => {
        const plans = await this.getPlansUsecase.execute();
        res.status(200).json(plans.map((p) => this.toResponse(p)));
    }

    private toResponse(plan: Plan) {
        return {
            id: plan.getId(),
            name: plan.getName(),
            priceCents: plan.getPriceCents(),
            billingCycle: plan.getBillingCycle(),
            maxUsers: plan.getMaxUsers(),
            maxClinics: plan.getMaxClinics(),
        };
    }
}
