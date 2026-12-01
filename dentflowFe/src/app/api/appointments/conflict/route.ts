import { getMockContext, errorResponse, jsonResponse } from "@/lib/mock/request";
import { mockStore } from "@/lib/mock/store";

export async function POST(req: Request) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const body = (await req.json()) as Record<string, unknown>;
  const doctorId = String(body.doctor_user_id);
  const startsAt = String(body.starts_at);
  const duration = Number(body.duration_min ?? 30);
  const excludeId = body.exclude_id ? String(body.exclude_id) : undefined;
  const conflict = mockStore.findConflict(
    ctx.clinic.id,
    doctorId,
    startsAt,
    duration,
    excludeId,
  );
  return jsonResponse({
    conflict: Boolean(conflict),
    next_slot: conflict
      ? mockStore.nextFreeSlot(ctx.clinic.id, doctorId, startsAt, duration)
      : null,
  });
}