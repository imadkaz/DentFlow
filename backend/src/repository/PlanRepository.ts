import { PrismaClient } from "../generated/prisma/client";
import { PlanMapper } from "../mapper/Plan.mapper";
import { Plan } from "../models/Plan.model";
import { IPlanRepository } from "./interfaces/IPlanRepository";

export class PlanRepository implements IPlanRepository {
    constructor(private readonly prisma: PrismaClient) {}

    async findAll(): Promise<Plan[]> {
        const rows = await this.prisma.plan.findMany({
            // name as tie-breaker keeps the order stable
            orderBy: [{ priceCents: 'asc' }, { name: 'asc' }],
        });
        return rows.map(PlanMapper.toDomain);
    }

    async findByName(name: string): Promise<Plan | null> {
        const raw = await this.prisma.plan.findUnique({ where: { name } });
        return raw ? PlanMapper.toDomain(raw) : null;
    }
}
