import { Request } from "express";
import { ValidationError } from "./exceptions/http/ValidationError";

export interface RequestContext {
    clinicId: string;
    userId?: string;
    role?: string;
}

/**
 * Routes behind `authenticate` get the VERIFIED context (req.auth).
 *
 * TEMPORARY fallback (decision D5): routes not yet protected still read the clinic
 * from the `x-clinic-id` header, unverified. Delete this fallback when the last
 * module is protected: afterwards a missing req.auth must be an error.
 */
export function getRequestContext(req: Request): RequestContext {
    if (req.auth) return req.auth;

    const clinicId = req.header('x-clinic-id');
    if (!clinicId || clinicId.trim().length === 0) {
        throw new ValidationError('x-clinic-id header is required');
    }
    return { clinicId: clinicId.trim() };
}
