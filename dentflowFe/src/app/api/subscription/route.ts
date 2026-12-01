import { getMockContext, errorResponse, jsonResponse } from "@/lib/mock/request";
import { getStore, mockStore } from "@/lib/mock/store";

export async function GET() {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  return jsonResponse(mockStore.getSubscription(ctx.clinic.id));
}

export async function PATCH(req: Request) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const body = (await req.json()) as { plan_id?: string };
  const store = getStore();
  const sub = store.subscriptions.find((s) => s.clinic_id === ctx.clinic.id);
  if (!sub || !body.plan_id) return errorResponse("Invalid", 400);
  sub.plan_id = body.plan_id;
  return jsonResponse(sub);
}