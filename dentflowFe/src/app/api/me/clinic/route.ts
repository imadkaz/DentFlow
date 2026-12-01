import { cookies } from "next/headers";
import { getMockContext, errorResponse, jsonResponse, SESSION_COOKIE } from "@/lib/mock/request";
import { mockStore } from "@/lib/mock/store";

export async function POST(req: Request) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const body = (await req.json()) as { clinic_id?: string };
  if (!body.clinic_id) return errorResponse("clinic_id required", 400);
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return errorResponse("Unauthorized", 401);
  const allowed = mockStore
    .getMe(ctx.user.id)
    .memberships.some((m) => m.clinic_id === body.clinic_id);
  if (!allowed) return errorResponse("Forbidden", 403);
  mockStore.setActiveClinic(token, body.clinic_id);
  return jsonResponse({ ok: true });
}