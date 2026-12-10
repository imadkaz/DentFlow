import { PrismaClient } from "../generated/prisma/client";
import { RefreshTokenMapper } from "../mapper/RefreshToken.mapper";
import { RefreshToken } from "../models/RefreshToken.model";
import { IRefreshTokenRepository, NextRefreshToken, RotateResult } from "./interfaces/IRefreshTokenRepository";

export class RefreshTokenRepository implements IRefreshTokenRepository {
    constructor(private readonly prisma: PrismaClient) {}

    async save(token: RefreshToken): Promise<void> {
        await this.prisma.refreshToken.create({ data: RefreshTokenMapper.toPersistence(token) });
    }

    async rotate(oldTokenHash: string, next: NextRefreshToken, now: Date): Promise<RotateResult> {
        return this.prisma.$transaction(async (tx) => {
            const old = await tx.refreshToken.findUnique({ where: { tokenHash: oldTokenHash } });
            if (!old) return { status: 'invalid' };

            // Already used (or logged out): either an attacker replaying a stolen token
            // or the real user holding a stale one. Kill the whole family either way.
            if (old.revokedAt) {
                await tx.refreshToken.updateMany({
                    where: { familyId: old.familyId, revokedAt: null },
                    data: { revokedAt: now },
                });
                return { status: 'reuse' };
            }

            if (old.expiresAt <= now) return { status: 'expired' };

            // The race guard: "revoke only if still active". Of two concurrent requests with
            // the same token, the second waits for the first's row lock, then re-checks
            // revokedAt IS NULL, finds it set, and updates 0 rows.
            const revoked = await tx.refreshToken.updateMany({
                where: { id: old.id, revokedAt: null },
                data: { revokedAt: now },
            });
            if (revoked.count === 0) {
                await tx.refreshToken.updateMany({
                    where: { familyId: old.familyId, revokedAt: null },
                    data: { revokedAt: now },
                });
                return { status: 'reuse' };
            }

            await tx.refreshToken.create({
                data: {
                    id: next.id,
                    userId: old.userId,
                    familyId: old.familyId,
                    tokenHash: next.tokenHash,
                    expiresAt: next.expiresAt,
                    createdAt: now,
                },
            });
            return { status: 'rotated', userId: old.userId };
        }, { maxWait: 10_000, timeout: 20_000 });
    }

    async revokeFamilyByTokenHash(tokenHash: string): Promise<void> {
        const row = await this.prisma.refreshToken.findUnique({ where: { tokenHash } });
        if (!row) return;
        await this.prisma.refreshToken.updateMany({
            where: { familyId: row.familyId, revokedAt: null },
            data: { revokedAt: new Date() },
        });
    }
}
