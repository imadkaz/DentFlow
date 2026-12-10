import { Plan } from "../../models/Plan.model";
import { IPlanRepository } from "../../repository/interfaces/IPlanRepository";

export class GetPlansUsecase {
    constructor(private readonly planRepository: IPlanRepository) {}

    async execute(): Promise<Plan[]> {
        return this.planRepository.findAll();
    }
}
