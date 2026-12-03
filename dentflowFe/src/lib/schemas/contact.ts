import { z } from "zod";

export const CONTACT_TOPICS = ["product", "pricing", "support"] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  clinic: z.string().trim().min(2, "Enter the clinic name").max(120),
  email: z.string().trim().email("Enter a valid email").max(255),
  topic: z.enum(CONTACT_TOPICS, { error: "Choose a topic" }),
  message: z
    .string()
    .trim()
    .min(10, "Write at least a short note")
    .max(2000, "Keep the note under 2,000 characters"),
});

export type ContactValues = z.infer<typeof contactSchema>;
