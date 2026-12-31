import { http } from '@/lib/http/client';
import type { Invoice, PayMethod, Payment } from '../domain/invoice';

export interface InvoiceRepository {
  byPatient(patientId: string): Promise<Invoice[]>;
  create(payload: { patientId: string; planId: string; amountCents: number; dueDate: string }): Promise<Invoice>;
  void(id: string): Promise<Invoice>;
  payments(invoiceId: string): Promise<Payment[]>;
  pay(
    invoiceId: string,
    payload: { amountCents: number; method: PayMethod; reference?: string },
  ): Promise<Payment>;
}

export const invoiceRepository: InvoiceRepository = {
  byPatient: (patientId) => http.get<Invoice[]>(`/invoices/patient/${patientId}`),
  create: (payload) => http.post<Invoice>('/invoices', payload),
  void: (id) => http.post<Invoice>(`/invoices/${id}/void`),
  payments: (invoiceId) => http.get<Payment[]>(`/invoices/${invoiceId}/payments`),
  pay: (invoiceId, payload) => http.post<Payment>(`/invoices/${invoiceId}/payments`, payload),
};
