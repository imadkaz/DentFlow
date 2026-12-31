import { z } from 'zod';

const email = z.string().trim().min(1, 'Email is required').email('Enter a valid email');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});
export type LoginInput = z.infer<typeof loginSchema>;

// Mirrors the backend rule: at least 8 chars, at most 72 BYTES (bcrypt limit).
export const signupSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required'),
  lastName: z.string().trim().min(1, 'Last name is required'),
  clinicName: z.string().trim().min(1, 'Clinic name is required'),
  email,
  password: z
    .string()
    .min(8, 'At least 8 characters')
    .refine((v) => new TextEncoder().encode(v).length <= 72, 'Too long (72 bytes max)'),
});
export type SignupInput = z.infer<typeof signupSchema>;
