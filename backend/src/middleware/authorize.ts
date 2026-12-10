import { NextFunction, Request, RequestHandler, Response } from 'express';
import { UserRole } from '../models/ClinicMembership.model';
import { HttpException } from '../util/exceptions/http/httpException';
import { UnauthorizedError } from '../util/exceptions/http/UnauthorizedError';

/** Use AFTER authenticate: allows only the listed roles. */
export function authorize(...allowed: UserRole[]): RequestHandler {
    return (req: Request, _res: Response, next: NextFunction) => {
        if (!req.auth) return next(new UnauthorizedError());
        if (!allowed.includes(req.auth.role)) {
            return next(new HttpException(403, 'You do not have permission to do this'));
        }
        next();
    };
}
