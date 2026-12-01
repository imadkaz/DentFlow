import { getMockContext, errorResponse, jsonResponse } from "@/lib/mock/request";
import { mockStore } from "@/lib/mock/store";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const { id } = await params;
  const body = (await req.json()) as Record<string, unknown>;
  try {
    const plan = mockStore.saveTreatmentPlan(ctx.clinic.id, {
      id,
      patient_id: body.patient_id ? String(body.patient_id) : undefined!,
      status: body.status as never,
    });
    return jsonResponse(plan);
  } catch (e) {
    const err = e as Error & { status?: number };
    return errorResponse(err.message, err.status ?? 400);
  }
}