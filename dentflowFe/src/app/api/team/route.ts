import { getMockContext, errorResponse, jsonResponse } from "@/lib/mock/request";
import { mockStore } from "@/lib/mock/store";

export async function GET() {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  return jsonResponse(mockStore.listTeam(ctx.clinic.id));
}

export async function POST(req: Request) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const body = (await req.json()) as Record<string, unknown>;
  const { subscription, plan } = mockStore.getSubscription(ctx.clinic.id);
  const team = mockStore.listTeam(ctx.clinic.id);
  if (plan && team.length >= plan.max_users) {
    return errorResponse("Plan user limit reached — upgrade to add members", 403);
  }
  void body;
  void subscription;
  return errorResponse("Mock team invite — wire POST /api/team", 501);
}