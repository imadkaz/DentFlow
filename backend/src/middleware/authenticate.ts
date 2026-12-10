import { NextFunction, Request, RequestHandler, Response } from 'express';
import { UserRole } from '../models/ClinicMembership.model';
import { IMembershipRepository } from '../repository/interfaces/IMembershipRepository';
import { TokenService } from '../services/TokenService';
import { HttpException } from '../util/exceptions/http/httpException';
import { UnauthorizedError } from '../util/exceptions/http/UnauthorizedError';
import { ValidationError } from '../util/exceptions/http/ValidationError';

export interface AuthContext {
    userId: string;
    clinicId: string;
    role: UserRole;
}

declare global {
    // eslint-disable-next-line @typescript-eslint/no-namespace
    namespace Express {
        interface Request {
            auth?: AuthContext;
        }
    }
}

/**
 * Who is calling, for which clinic, as what.
 *  1. Bearer access token  -> userId (proves identity only).
 *  2. x-clinic-id header   -> which clinic the user wants to work in.
 *     Omitted: allowed only if the user belongs to exactly one clinic.
 *  3. Membership looked up in the DB on EVERY request -> role.
 *     The header is a request, never proof: it counts only if a membership row exists.
 *     Removing someone from a clinic takes effect immediately, not when their token expires.
 */
export function authenticate(tokenService: TokenService, memberships: IMembershipRepository): RequestHandler {
    return async (req: Request, _res: Response, next: NextFunction) => {
        try {
            const match = /^Bearer (.+)$/i.exec(req.header('authorization') ?? '');
            if (!match) throw new UnauthorizedError('Missing bearer token');
            const { userId } = tokenService.verifyAccessToken(match[1].trim());

            const requested = req.header('x-clinic-id')?.trim();
            let membership;
            if (requested) {
                membership = await memberships.findByUserAndClinic(userId, requested);
            } else {
                const all = await memberships.findByUserId(userId);
                if (all.length > 1) {
                    throw new ValidationError('x-clinic-id header is required (you belong to several clinics)');
                }
                membership = all[0] ?? null;
            }
            if (!membership) {
                // Same answer whether the clinic does not exist or the user is not in it.
                throw new HttpException(403, 'You do not have access to this clinic');
            }

            req.auth = { userId, clinicId: membership.clinicId, role: membership.role };
            next();
        } catch (e) {
            next(e);
        }
    };
}
