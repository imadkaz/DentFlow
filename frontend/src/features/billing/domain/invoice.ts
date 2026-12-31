import { z } from 'zod';
import { parseToCents } from '@/shared/utils/format';

export type InvoiceStatus = 'unpaid' | 'partial' | 'paid' | 'overdue' | 'void';
export const PAY_METHODS = ['cash', 'card', 'insurance', 'bank_transfer', 'other'] as const;
export type PayMethod = (typeof PAY_METHODS)[number];

/** All amounts here are INTEGER CENTS. Status and balances are derived by the server. */
export interface Invoice {
  id: string;
  clinicId: string;
  patientId: string;
  planId: string;
  status: InvoiceStatus;
  amountCents: number;
  paidCents: number;
  balanceCents: number;
  dueDate: string; // YYYY-MM-DD
  issuedAt: string;
}

export interface Payment {
  id: string;
  invoiceId: string;
  amountCents: number;
  method: PayMethod;
  reference: string | null;
  paidAt: string;
}

export const invoiceStatusTone = {
  unpaid: 'warn',
  partial: 'info',
  paid: 'ok',
  overdue: 'bad',
  void: 'neutral',
} as const;

const money = z
  .string()
  .refine((v) => parseToCents(v) !== null, 'Enter an amount like 50 or 49.90');

export const invoiceFormSchema = z.object({
  planId: z.string().min(1, 'Choose a treatment plan'),
  amount: money,
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a due date'),
});
export type InvoiceFormValues = z.infer<typeof invoiceFormSchema>;

/** Rules mirrored from the backend: a reference is mandatory for card and bank transfer. */
export const METHODS_NEEDING_REFERENCE: PayMethod[] = ['card', 'bank_transfer'];

export const paymentFormSchema = z
  .object({
    amount: money,
    method: z.enum(PAY_METHODS),
    reference: z.string().trim().max(120),
  })
  .refine((v) => !METHODS_NEEDING_REFERENCE.includes(v.method) || v.reference.length > 0, {
    path: ['reference'],
    message: 'A reference is required for card and bank transfer',
  });
export type PaymentFormValues = z.infer<typeof paymentFormSchema>;

/** Largest amount that can still be paid; the UI refuses more before the server has to (409). */
export function remainingCents(invoice: Pick<Invoice, 'balanceCents' | 'status'>): number {
  return invoice.status === 'void' || invoice.status === 'paid' ? 0 : Math.max(invoice.balanceCents, 0);
}

export function canRecordPayment(invoice: Pick<Invoice, 'balanceCents' | 'status'>): boolean {
  return remainingCents(invoice) > 0;
}

export function canVoid(invoice: Pick<Invoice, 'status' | 'paidCents'>): boolean {
  return invoice.status !== 'void' && invoice.paidCents === 0;
}
