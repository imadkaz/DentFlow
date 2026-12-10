import { IRefreshTokenRepository } from "../../repository/interfaces/IRefreshTokenRepository";
import { TokenService } from "../../services/TokenService";
import { ValidationError } from "../../util/exceptions/http/ValidationError";

export class LogoutUsecase {
    constructor(private readonly refreshTokenRepository: IRefreshTokenRepository) {}

    /** Idempotent: an unknown or already-revoked token is not an error (the goal is "no session"). */
    async execute(input: { refreshToken: unknown }): Promise<void> {
        if (typeof input.refreshToken !== 'string' || input.refreshToken.length === 0) {
            throw new ValidationError('refreshToken is required');
        }
        await this.refreshTokenRepository.revokeFamilyByTokenHash(TokenService.hashToken(input.refreshToken));
    }
}
