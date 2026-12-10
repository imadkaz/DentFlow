import { randomUUID } from 'node:crypto';
import { IRefreshTokenRepository } from "../../repository/interfaces/IRefreshTokenRepository";
import { ACCESS_TOKEN_TTL_SECONDS, REFRESH_TOKEN_TTL_MS, TokenService } from "../../services/TokenService";
import { UnauthorizedError } from "../../util/exceptions/http/UnauthorizedError";
import { ValidationError } from "../../util/exceptions/http/ValidationError";

export interface RefreshResult {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}

export class RefreshUsecase {
    constructor(
        private readonly tokenService: TokenService,
        private readonly refreshTokenRepository: IRefreshTokenRepository,
    ) {}

    async execute(input: { refreshToken: unknown }): Promise<RefreshResult> {
        if (typeof input.refreshToken !== 'string' || input.refreshToken.length === 0) {
            throw new ValidationError('refreshToken is required');
        }

        const next = this.tokenService.generateRefreshToken();
        const now = new Date();
        const result = await this.refreshTokenRepository.rotate(
            TokenService.hashToken(input.refreshToken),
            { id: randomUUID(), tokenHash: next.tokenHash, expiresAt: new Date(now.getTime() + REFRESH_TOKEN_TTL_MS) },
            now,
        );

        if (result.status !== 'rotated') {
            // Same message for invalid / expired / reused: the client learns nothing about which.
            throw new UnauthorizedError('Invalid refresh token');
        }
        return {
            accessToken: this.tokenService.signAccessToken(result.userId),
            refreshToken: next.token,
            expiresIn: ACCESS_TOKEN_TTL_SECONDS,
        };
    }
}
