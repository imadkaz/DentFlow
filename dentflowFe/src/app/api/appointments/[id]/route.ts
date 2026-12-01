import { getMockContext, errorResponse, jsonResponse } from "@/lib/mock/request";
import { mockStore } from "@/lib/mock/store";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const { id } = await params;
  const body = (await req.json()) as Record<string, unknown>;
  try {
    const apt = mockStore.saveAppointment(ctx.clinic.id, {
      id,
      patient_id: body.patient_id ? String(body.patient_id) : undefined!,
      doctor_user_id: body.doctor_user_id ? String(body.doctor_user_id) : undefined!,
      starts_at: body.starts_at ? String(body.starts_at) : undefined!,
      procedure: body.procedure ? String(body.procedure) : undefined,
      duration_min: body.duration_min ? Number(body.duration_min) : undefined,
      status: body.status as never,
      notes: body.notes !== undefined ? (body.notes ? String(body.notes) : null) : undefined,
    });
    return jsonResponse(apt);
  } catch (e) {
    const err = e as Error & { status?: number };
    return errorResponse(err.message, err.status ?? 500);
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const { id } = await params;
  const store = (await import("@/lib/mock/store")).getStore();
  const idx = store.appointments.findIndex((a) => a.id === id);
  if (idx === -1) return errorResponse("Not found", 404);
  store.appointments.splice(idx, 1);
  return jsonResponse({ ok: true });
}