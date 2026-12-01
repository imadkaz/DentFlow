import { z } from "zod";
import { PATIENT_STATUSES } from "@/types";

export const patientFormSchema = z.object({
  name: z.string().min(1).max(120),
  initials: z.string().min(1).max(3),
  email: z.string().email().max(255).optional().or(z.literal("")),
  phone: z.string().max(40).optional().or(z.literal("")),
  address: z.string().max(255).optional().or(z.literal("")),
  date_of_birth: z.string().optional().or(z.literal("")),
  status: z.enum(PATIENT_STATUSES),
});

export type PatientFormValues = z.infer<typeof patientFormSchema>;