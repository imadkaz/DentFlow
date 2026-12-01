import { getMockContext, errorResponse, jsonResponse } from "@/lib/mock/request";
import { getStore } from "@/lib/mock/store";

type Params = { params: Promise<{ id: string; stageId: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const { stageId } = await params;
  const body = (await req.json()) as { completed_at?: string | null };
  const store = getStore();
  const idx = store.stages.findIndex((s) => s.id === stageId);
  if (idx === -1) return errorResponse("Not found", 404);
  const stage = store.stages[idx];
  const planStages = store.stages
    .filter((s) => s.treatment_plan_id === stage.treatment_plan_id)
    .sort((a, b) => a.sequence - b.sequence);
  const next = planStages.find((s) => !s.completed_at);
  if (body.completed_at && next && next.id !== stageId) {
    return errorResponse("Complete stages in order", 400);
  }
  store.stages[idx] = {
    ...stage,
    completed_at: body.completed_at ?? null,
  };
  return jsonResponse(store.stages[idx]);
}