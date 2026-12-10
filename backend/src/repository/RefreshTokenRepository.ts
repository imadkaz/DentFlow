import { PrismaClient } from "../generated/prisma/client";
import { RefreshTokenMapper } from "../mapper/RefreshToken.mapper";
import { RefreshToken } from "../models/RefreshToken.model";
import { IRefreshTokenRepository } from "./interfaces/IRefreshTokenRepository";

export class RefreshTokenRepository implements IRefreshTokenRepository {
    constructor(private readonly prisma: PrismaClient) {}

    async save(token: RefreshToken): Promise<void> {
        await this.prisma.refreshToken.create({ data: RefreshTokenMapper.toPersistence(token) });
    }
}
