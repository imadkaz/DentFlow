// src/repository/IRepository.ts
export interface IRepository<T> {
    findById(id: string): Promise<T | null>;
    save(entity: T): Promise<T>;
    update(entity: T): Promise<T>;
    delete(id: string): Promise<void>;
}

/**
 * Repository for data that belongs to ONE clinic. Reads take clinicId and return null
 * for another clinic's records (callers answer 404, never 403, so existence does not leak).
 * Writes receive an entity the use case already loaded through a scoped read.
 */
export interface ITenantRepository<T> {
    findById(id: string, clinicId: string): Promise<T | null>;
    save(entity: T): Promise<T>;
    update(entity: T): Promise<T>;
    delete(id: string): Promise<void>;
}
