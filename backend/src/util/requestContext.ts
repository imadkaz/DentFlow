import { Request } from "express";
import { AuthContext } from "../middleware/authenticate";
import { UnauthorizedError } from "./exceptions/http/UnauthorizedError";

export type RequestContext = AuthContext;

/**
 * The VERIFIED caller: user, clinic and role, set by the `authenticate` middleware.
 * The clinic never comes from the body, the URL or an unverified header.
 * Reaching a handler without it means a route was mounted without `authenticate`: refuse.
 */
export function getRequestContext(req: Request): RequestContext {
    if (!req.auth) {
        throw new UnauthorizedError();
    }
    return req.auth;
}
