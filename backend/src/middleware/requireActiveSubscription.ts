import { NextFunction, Request, RequestHandler, Response } from 'express';
import { ISubscriptionRepository } from '../repository/interfaces/ISubscriptionRepository';
import { HttpException } from '../util/exceptions/http/httpException';
import { UnauthorizedError } from '../util/exceptions/http/UnauthorizedError';

const READ_ONLY_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Use AFTER authenticate. Trial over / unpaid => the clinic can still READ its data,
 * but every write is refused with 402. Evaluated per request from the stored dates
 * (no cron job needed to "expire" a trial).
 */
export function requireActiveSubscription(
    subscriptions: ISubscriptionRepository,
    now: () => Date = () => new Date(),
): RequestHandler {
    return async (req: Request, _res: Response, next: NextFunction) => {
        try {
            if (!req.auth) throw new UnauthorizedError();
            if (READ_ONLY_METHODS.has(req.method)) return next();

            const subscription = await subscriptions.findByClinicId(req.auth.clinicId);
            if (!subscription || !subscription.isWritable(now())) {
                throw new HttpException(402, 'Your subscription is not active. Renew it to make changes.');
            }
            next();
        } catch (e) {
            next(e);
        }
    };
}
