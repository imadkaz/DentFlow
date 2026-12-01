import { getMockContext, errorResponse, jsonResponse } from "@/lib/mock/request";
import { mockStore } from "@/lib/mock/store";
import type { ToothStatus, ToothSurface } from "@/types";

type Params = { params: Promise<{ id: string; num: string }> };

export async function PUT(req: Request, { params }: Params) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const { id, num } = await params;
  const body = (await req.json()) as Record<string, unknown>;
  const tooth = mockStore.upsertTooth(id, Number(num), {
    status: body.status as ToothStatus,
    surfaces: body.surfaces as ToothSurface[],
    notes: body.notes ? String(body.notes) : null,
  });
  return jsonResponse(tooth);
}