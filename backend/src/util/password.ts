import { ValidationError } from "./exceptions/http/ValidationError";

export const BCRYPT_COST = 12;

/**
 * bcrypt silently ignores everything after the first 72 BYTES, so a longer
 * password would be accepted but only partially checked. We reject it instead.
 */
export function assertValidPassword(password: unknown): asserts password is string {
    if (typeof password !== 'string') {
        throw new ValidationError('password is required');
    }
    if (password.length < 8) {
        throw new ValidationError('Password must be at least 8 characters');
    }
    if (Buffer.byteLength(password, 'utf8') > 72) {
        throw new ValidationError('Password must be at most 72 bytes');
    }
}
