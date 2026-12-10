import { ValidationError } from "./exceptions/http/ValidationError";

/** Rejects a value that is not one of the enum's values (otherwise Prisma fails later with a 500). */
export function assertEnum<T extends string>(value: unknown, allowed: Record<string, T>, field: string): asserts value is T {
    if (!Object.values(allowed).includes(value as T)) {
        throw new ValidationError(`${field} must be one of: ${Object.values(allowed).join(', ')}`);
    }
}

/** Optional text with a maximum length that mirrors the DB column (VarChar(n)). */
export function assertMaxLength(value: string | null | undefined, max: number, field: string): void {
    if (value !== null && value !== undefined && (typeof value !== 'string' || value.length > max)) {
        throw new ValidationError(`${field} must be a string of at most ${max} characters`);
    }
}

export function assertStringArray(value: unknown, field: string): void {
    if (!Array.isArray(value) || value.some((v) => typeof v !== 'string')) {
        throw new ValidationError(`${field} must be an array of strings`);
    }
}
