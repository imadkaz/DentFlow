import { z } from 'zod';

export interface Doctor {
  id: string;
  clinicId: string;
  userId: string;
  name: string;
  licenseNo: string;
  specialty: string | null;
  phone: string | null;
  email: string | null;
  createdAt: string;
}

export const doctorFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  licenseNo: z.string().trim().min(1, 'License number is required').max(40),
  specialty: z.string().trim().max(80),
  phone: z.string().trim().max(30),
  email: z.union([z.literal(''), z.string().trim().email('Enter a valid email').max(120)]),
});
export type DoctorFormValues = z.infer<typeof doctorFormSchema>;

export interface CreateDoctorPayload {
  userId: string;
  name: string;
  licenseNo: string;
  specialty?: string;
  phone?: string;
  email?: string;
}

export function toDoctorFields(v: DoctorFormValues) {
  const out: Omit<CreateDoctorPayload, 'userId'> = { name: v.name, licenseNo: v.licenseNo };
  if (v.specialty) out.specialty = v.specialty;
  if (v.phone) out.phone = v.phone;
  if (v.email) out.email = v.email;
  return out;
}
