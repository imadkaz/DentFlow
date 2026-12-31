'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { PayMethod } from '../domain/invoice';
import { invoiceRepository as repo } from '../infrastructure/invoice.repository';

export const invoiceKeys = {
  patient: (patientId: string) => ['invoices', patientId] as const,
  payments: (invoiceId: string) => ['payments', invoiceId] as const,
};

export function useInvoices(patientId: string) {
  return useQuery({ queryKey: invoiceKeys.patient(patientId), queryFn: () => repo.byPatient(patientId) });
}

export function usePayments(invoiceId: string, enabled = true) {
  return useQuery({ queryKey: invoiceKeys.payments(invoiceId), queryFn: () => repo.payments(invoiceId), enabled });
}

export function useCreateInvoice(patientId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: { planId: string; amountCents: number; dueDate: string }) => repo.create({ patientId, ...p }),
    onSuccess: () => qc.invalidateQueries({ queryKey: invoiceKeys.patient(patientId) }),
  });
}

export function useVoidInvoice(patientId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => repo.void(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: invoiceKeys.patient(patientId) }),
  });
}

export function useRecordPayment(patientId: string, invoiceId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: { amountCents: number; method: PayMethod; reference?: string }) => repo.pay(invoiceId, p),
    onSuccess: () => {
      // The invoice's paid/balance/status are derived on the server: refetch, never recompute.
      qc.invalidateQueries({ queryKey: invoiceKeys.patient(patientId) });
      qc.invalidateQueries({ queryKey: invoiceKeys.payments(invoiceId) });
    },
  });
}
