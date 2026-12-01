import { getMockContext, errorResponse, jsonResponse } from "@/lib/mock/request";
import { mockStore } from "@/lib/mock/store";

export async function GET() {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  return jsonResponse(mockStore.getMe(ctx.user.id));
}