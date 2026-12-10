import { Prisma } from '../generated/prisma/client';
import { RefreshToken } from '../models/RefreshToken.model';

export class RefreshTokenMapper {
    static toPersistence(t: RefreshToken): Prisma.RefreshTokenUncheckedCreateInput {
        return {
            id: t.getId(),
            userId: t.getUserId(),
            familyId: t.getFamilyId(),
            tokenHash: t.getTokenHash(),
            expiresAt: t.getExpiresAt(),
            revokedAt: t.getRevokedAt(),
            createdAt: t.getCreatedAt(),
        };
    }
}
