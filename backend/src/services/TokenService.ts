import jwt from 'jsonwebtoken';
import { createHash, randomBytes } from 'node:crypto';
import { UnauthorizedError } from '../util/exceptions/http/UnauthorizedError';

/** audience separates staff tokens from the future patient-portal tokens. */
export const STAFF_AUDIENCE = 'clinic-staff';
const ISSUER = 'dentflow';
const ALGORITHM = 'HS256';

export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
export const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export class TokenService {
    constructor(private readonly secret: string) {
        if (!secret) throw new Error('TokenService requires a secret');
    }

    /** The token only proves WHO (sub). Clinic and role are read from the DB per request. */
    signAccessToken(userId: string): string {
        return jwt.sign({}, this.secret, {
            algorithm: ALGORITHM,
            subject: userId,
            audience: STAFF_AUDIENCE,
            issuer: ISSUER,
            expiresIn: ACCESS_TOKEN_TTL_SECONDS,
        });
    }

    verifyAccessToken(token: string): { userId: string } {
        try {
            // algorithms is pinned: never trust the "alg" header sent by the client.
            const payload = jwt.verify(token, this.secret, {
                algorithms: [ALGORITHM],
                audience: STAFF_AUDIENCE,
                issuer: ISSUER,
            });
            if (typeof payload === 'string' || !payload.sub) {
                throw new UnauthorizedError('Invalid token');
            }
            return { userId: payload.sub };
        } catch (e) {
            if (e instanceof UnauthorizedError) throw e;
            throw new UnauthorizedError('Invalid or expired token');
        }
    }

    /** Opaque random token for the client; only its SHA-256 hash is stored. */
    generateRefreshToken(): { token: string; tokenHash: string } {
        const token = randomBytes(32).toString('base64url');
        return { token, tokenHash: TokenService.hashToken(token) };
    }

    static hashToken(token: string): string {
        return createHash('sha256').update(token).digest('hex');
    }
}
