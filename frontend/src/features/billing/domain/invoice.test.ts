import { describe, expect, it } from 'vitest';
import { canRecordPayment, canVoid, paymentFormSchema, remainingCents } from './invoice';

describe('invoice rules', () => {
  it('only unpaid balance can be paid', () => {
    expect(remainingCents({ status: 'partial', balanceCents: 2500 })).toBe(2500);
    expect(remainingCents({ status: 'paid', balanceCents: 0 })).toBe(0);
    expect(remainingCents({ status: 'void', balanceCents: 5000 })).toBe(0);
    expect(canRecordPayment({ status: 'overdue', balanceCents: 100 })).toBe(true);
    expect(canRecordPayment({ status: 'void', balanceCents: 100 })).toBe(false);
  });
  it('an invoice with payments cannot be voided', () => {
    expect(canVoid({ status: 'unpaid', paidCents: 0 })).toBe(true);
    expect(canVoid({ status: 'partial', paidCents: 1000 })).toBe(false);
    expect(canVoid({ status: 'void', paidCents: 0 })).toBe(false);
  });
});

describe('payment form', () => {
  it('requires a reference for card and bank transfer only', () => {
    const base = { amount: '10', reference: '' };
    expect(paymentFormSchema.safeParse({ ...base, method: 'cash' }).success).toBe(true);
    expect(paymentFormSchema.safeParse({ ...base, method: 'card' }).success).toBe(false);
    expect(paymentFormSchema.safeParse({ ...base, method: 'bank_transfer' }).success).toBe(false);
    expect(paymentFormSchema.safeParse({ amount: '10', method: 'card', reference: 'TX-1' }).success).toBe(true);
  });
  it('rejects an invalid amount', () => {
    expect(paymentFormSchema.safeParse({ amount: '0', method: 'cash', reference: '' }).success).toBe(false);
  });
});
