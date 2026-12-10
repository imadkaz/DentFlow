import { describe, expect, it } from 'vitest';
import { RefreshUsecase } from './RefreshUsecase';
import { LogoutUsecase } from './LogoutUsecase';
import { TokenService } from '../../services/TokenService';
import { IRefreshTokenRepository, RotateResult } from '../../repository/interfaces/IRefreshTokenRepository';

const tokens = new TokenService('test-secret-test-secret-test-secret');

function repo(result: RotateResult) {
    const calls: { rotatedFrom?: string; revoked?: string } = {};
    const r: IRefreshTokenRepository = {
        save: async () => {},
        rotate: async (oldHash) => { calls.rotatedFrom = oldHash; return result; },
        revokeFamilyByTokenHash: async (h) => { calls.revoked = h; },
    };
    return { r, calls };
}

describe('RefreshUsecase', () => {
    it('on rotation returns a new access + refresh token for the same user', async () => {
        const { r, calls } = repo({ status: 'rotated', userId: 'u1' });
        const out = await new RefreshUsecase(tokens, r).execute({ refreshToken: 'old-token' });
        expect(tokens.verifyAccessToken(out.accessToken)).toEqual({ userId: 'u1' });
        expect(out.refreshToken).not.toBe('old-token');
        expect(calls.rotatedFrom).toBe(TokenService.hashToken('old-token')); // hashed, never raw
    });

    it.each(['invalid', 'expired', 'reuse'] as const)('%s -> the same 401', async (status) => {
        const { r } = repo({ status } as RotateResult);
        const err = await new RefreshUsecase(tokens, r).execute({ refreshToken: 'x' }).catch((e) => e);
        expect(err.status).toBe(401);
        expect(err.message).toBe('Invalid refresh token');
    });

    it('missing token -> ValidationError', async () => {
        const { r } = repo({ status: 'invalid' });
        await expect(new RefreshUsecase(tokens, r).execute({ refreshToken: undefined }))
            .rejects.toMatchObject({ name: 'ValidationError' });
    });
});

describe('LogoutUsecase', () => {
    it('revokes the family by the hash of the token', async () => {
        const { r, calls } = repo({ status: 'invalid' });
        await new LogoutUsecase(r).execute({ refreshToken: 'tok' });
        expect(calls.revoked).toBe(TokenService.hashToken('tok'));
    });
    it('missing token -> ValidationError', async () => {
        const { r } = repo({ status: 'invalid' });
        await expect(new LogoutUsecase(r).execute({ refreshToken: 5 })).rejects.toMatchObject({ name: 'ValidationError' });
    });
});
