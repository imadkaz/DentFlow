import { getMockContext, errorResponse, jsonResponse } from "@/lib/mock/request";
import { mockStore } from "@/lib/mock/store";

export async function GET(req: Request) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const { searchParams } = new URL(req.url);
  let doctorId = searchParams.get("doctor_id") ?? undefined;
  if (ctx.membership.role === "doctor") {
    doctorId = ctx.user.id;
  }
  return jsonResponse(mockStore.dashboardSummary(ctx.clinic.id, doctorId));
}