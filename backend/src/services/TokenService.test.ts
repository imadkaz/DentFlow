import { describe, it, expect } from 'vitest';
import jwt from 'jsonwebtoken';
import { TokenService } from './TokenService';

const svc = new TokenService('test-secret-test-secret-test-secret');

describe('TokenService access tokens', () => {
    it('round-trips the user id', () => {
        expect(svc.verifyAccessToken(svc.signAccessToken('u1'))).toEqual({ userId: 'u1' });
    });
    it('rejects a token signed with another secret', () => {
        const other = new TokenService('another-secret-another-secret-12345');
        expect(() => svc.verifyAccessToken(other.signAccessToken('u1'))).toThrow();
    });
    it('rejects an expired token', () => {
        const expired = jwt.sign({}, 'test-secret-test-secret-test-secret', {
            subject: 'u1', audience: 'clinic-staff', issuer: 'dentflow', expiresIn: -10,
        });
        expect(() => svc.verifyAccessToken(expired)).toThrow();
    });
    it('rejects a wrong audience (e.g. a future patient token)', () => {
        const t = jwt.sign({}, 'test-secret-test-secret-test-secret', {
            subject: 'u1', audience: 'patient', issuer: 'dentflow', expiresIn: 60,
        });
        expect(() => svc.verifyAccessToken(t)).toThrow();
    });
    it('rejects alg=none and garbage', () => {
        const none = jwt.sign({ sub: 'u1' }, '', { algorithm: 'none', audience: 'clinic-staff', issuer: 'dentflow' });
        expect(() => svc.verifyAccessToken(none)).toThrow();
        expect(() => svc.verifyAccessToken('not.a.jwt')).toThrow();
    });
});

describe('TokenService refresh tokens', () => {
    it('stores a hash, not the token, and hashing is deterministic', () => {
        const { token, tokenHash } = svc.generateRefreshToken();
        expect(tokenHash).not.toContain(token);
        expect(TokenService.hashToken(token)).toBe(tokenHash);
        expect(svc.generateRefreshToken().token).not.toBe(token);
    });
});
