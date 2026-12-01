import { getMockContext, errorResponse, jsonResponse } from "@/lib/mock/request";
import { getStore, mockStore } from "@/lib/mock/store";

export async function GET(req: Request) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const { searchParams } = new URL(req.url);
  const patientId = searchParams.get("patient_id") ?? undefined;
  const status = searchParams.get("status");
  let list = mockStore.listInvoices(ctx.clinic.id, patientId);
  if (status) list = list.filter((i) => i.status === status);
  const store = getStore();
  const enriched = list
    .map((inv) => {
      const patient = store.patients.find((p) => p.id === inv.patient_id);
      return { ...inv, patient_name: patient?.name ?? "—" };
    })
    .sort((a, b) => {
      if (a.status === "overdue" && b.status !== "overdue") return -1;
      if (b.status === "overdue" && a.status !== "overdue") return 1;
      return a.due_date.localeCompare(b.due_date);
    });
  return jsonResponse(enriched);
}

export async function POST(req: Request) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const body = (await req.json()) as Record<string, unknown>;
  const store = getStore();
  const { nextId } = await import("@/lib/mock/ids");
  const row = {
    id: nextId("inv"),
    clinic_id: ctx.clinic.id,
    patient_id: String(body.patient_id),
    treatment_plan_id: String(body.treatment_plan_id),
    amount: String(body.amount),
    due_date: String(body.due_date),
    status: "unpaid" as const,
    voided_at: null,
    created_at: new Date().toISOString(),
    paid_amount: "0.00",
    remaining_amount: String(body.amount),
  };
  store.invoices.push(row);
  mockStore.recomputePatientBalanceFromInvoices(row.patient_id);
  return jsonResponse(mockStore.listInvoices(ctx.clinic.id).find((i) => i.id === row.id), 201);
}