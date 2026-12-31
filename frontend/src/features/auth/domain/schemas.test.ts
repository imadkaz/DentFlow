import { describe, expect, it } from 'vitest';
import { signupSchema } from './schemas';

const valid = { firstName: 'A', lastName: 'B', clinicName: 'C', email: 'a@b.co', password: '12345678' };

describe('signupSchema', () => {
  it('accepts valid input', () => expect(signupSchema.safeParse(valid).success).toBe(true));
  it('rejects short passwords', () => expect(signupSchema.safeParse({ ...valid, password: '1234567' }).success).toBe(false));
  it('rejects passwords over 72 BYTES (bcrypt), even if under 72 characters', () => {
    // 40 emoji = 40 chars? no: each is 4 bytes -> 160 bytes
    expect(signupSchema.safeParse({ ...valid, password: '😀'.repeat(20) }).success).toBe(false);
  });
  it('rejects a bad email', () => expect(signupSchema.safeParse({ ...valid, email: 'nope' }).success).toBe(false));
});
