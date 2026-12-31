import { z } from 'zod';

export interface Clinic {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  currency: string;
  logoUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export const clinicFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  phone: z.string().trim().max(30),
  email: z.union([z.literal(''), z.string().trim().email('Enter a valid email')]),
  currency: z.string().trim().regex(/^[A-Za-z]{3}$/, 'Use a 3-letter code, e.g. USD'),
  logoUrl: z.union([z.literal(''), z.string().trim().url('Enter a valid URL')]),
});
export type ClinicFormValues = z.infer<typeof clinicFormSchema>;

export const profileFormSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required'),
  lastName: z.string().trim().min(1, 'Last name is required'),
});
export type ProfileFormValues = z.infer<typeof profileFormSchema>;
