import { RefreshToken } from "../../models/RefreshToken.model";

export type RotateResult =
    | { status: 'rotated'; userId: string }
    | { status: 'invalid' }   // no such token
    | { status: 'expired' }
    | { status: 'reuse' };    // token was already used/revoked -> its whole family is now revoked

export interface NextRefreshToken {
    id: string;
    tokenHash: string;
    expiresAt: Date;
}

export interface IRefreshTokenRepository {
    save(token: RefreshToken): Promise<void>;

    /**
     * Atomically trades an active refresh token for a new one in the SAME family.
     * MUST be safe under concurrency: if two requests present the same token at the
     * same time, exactly one gets 'rotated'; the other gets 'reuse'.
     * On 'reuse' the whole family is revoked (someone may have stolen the token).
     * Returns a result instead of throwing so that the family revocation is committed.
     */
    rotate(oldTokenHash: string, next: NextRefreshToken, now: Date): Promise<RotateResult>;

    /** Revokes every active token of the family the given token belongs to. No-op if unknown. */
    revokeFamilyByTokenHash(tokenHash: string): Promise<void>;
}
