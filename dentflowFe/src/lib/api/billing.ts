import type { Invoice, InvoiceListItem, Payment } from "@/types";
import { apiRequest } from "./http";

export const billingApi = {
  listInvoices(
    clinicId: string,
    params?: { status?: string; patient_id?: string; due_from?: string; due_to?: string },
  ) {
    const search = new URLSearchParams(params as Record<string, string>);
    return apiRequest<InvoiceListItem[]>(
      `/api/invoices?${search.toString()}`,
      { clinicId },
    );
  },
  listPatientInvoices(patientId: string, clinicId: string) {
    return apiRequest<Invoice[]>(`/api/patients/${patientId}/invoices`, {
      clinicId,
    });
  },
  createInvoice(body: Record<string, unknown>, clinicId: string) {
    return apiRequest<Invoice>("/api/invoices", {
      method: "POST",
      body,
      clinicId,
    });
  },
  recordPayment(invoiceId: string, body: Record<string, unknown>, clinicId: string) {
    return apiRequest<{ payment: Payment; invoice: Invoice }>(
      `/api/invoices/${invoiceId}/payments`,
      { method: "POST", body, clinicId },
    );
  },
  voidInvoice(invoiceId: string, clinicId: string) {
    return apiRequest<Invoice>(`/api/invoices/${invoiceId}/void`, {
      method: "PATCH",
      clinicId,
    });
  },
};