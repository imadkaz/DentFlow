import { getMockContext, errorResponse, jsonResponse } from "@/lib/mock/request";
import { getStore, mockStore } from "@/lib/mock/store";
import { nextId } from "@/lib/mock/ids";
import type { TreatmentPlanStage } from "@/types";

export async function POST(req: Request) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const body = (await req.json()) as Record<string, unknown>;
  try {
    const plan = mockStore.saveTreatmentPlan(ctx.clinic.id, {
      patient_id: String(body.patient_id),
      doctor_user_id: body.doctor_user_id ? String(body.doctor_user_id) : undefined,
      treatment_type: String(body.treatment_type ?? "General"),
      status: body.status as never,
      start_date: String(body.start_date ?? new Date().toISOString().slice(0, 10)),
      end_date: body.end_date ? String(body.end_date) : null,
      total_cost: String(body.total_cost ?? "0.00"),
    });
    const stages = (body.stages as { name: string; notes?: string }[]) ?? [];
    const store = getStore();
    stages.forEach((s, i) => {
      const row: TreatmentPlanStage = {
        id: nextId("stg"),
        treatment_plan_id: plan.id,
        sequence: i + 1,
        name: s.name,
        notes: s.notes ?? null,
        completed_at: null,
      };
      store.stages.push(row);
    });
    return jsonResponse(plan, 201);
  } catch (e) {
    const err = e as Error & { status?: number };
    return errorResponse(err.message, err.status ?? 400);
  }
}