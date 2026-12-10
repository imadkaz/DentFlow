import { randomUUID } from 'node:crypto';
import { RefreshToken } from "../../models/RefreshToken.model";
import { User } from "../../models/User.model";
import { IRefreshTokenRepository } from "../../repository/interfaces/IRefreshTokenRepository";
import { ACCESS_TOKEN_TTL_SECONDS, REFRESH_TOKEN_TTL_MS, TokenService } from "../../services/TokenService";
import { MembershipView } from "../../repository/interfaces/IMembershipRepository";

export interface AuthResult {
    user: User;
    memberships: MembershipView[];
    accessToken: string;
    refreshToken: string;
    expiresIn: number; // access token lifetime, seconds
}

/** Shared by signup and login: mints the token pair and stores the refresh hash. */
export class SessionIssuer {
    constructor(
        private readonly tokenService: TokenService,
        private readonly refreshTokenRepository: IRefreshTokenRepository,
    ) {}

    async issue(user: User, memberships: MembershipView[]): Promise<AuthResult> {
        const { token, tokenHash } = this.tokenService.generateRefreshToken();
        const now = new Date();
        await this.refreshTokenRepository.save(RefreshToken.create({
            id: randomUUID(),
            userId: user.getId(),
            familyId: randomUUID(), // a new login starts a new rotation family
            tokenHash,
            expiresAt: new Date(now.getTime() + REFRESH_TOKEN_TTL_MS),
            createdAt: now,
        }));
        return {
            user,
            memberships,
            accessToken: this.tokenService.signAccessToken(user.getId()),
            refreshToken: token,
            expiresIn: ACCESS_TOKEN_TTL_SECONDS,
        };
    }
}
