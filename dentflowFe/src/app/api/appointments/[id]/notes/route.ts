import { getMockContext, errorResponse, jsonResponse } from "@/lib/mock/request";
import { mockStore } from "@/lib/mock/store";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const { id } = await params;
  return jsonResponse(mockStore.listAppointmentNotes(id));
}

export async function POST(req: Request, { params }: Params) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const { id } = await params;
  const body = (await req.json()) as { body?: string };
  if (!body.body?.trim()) return errorResponse("Note body required", 400);
  const note = mockStore.addAppointmentNote(id, ctx.user, body.body.trim());
  return jsonResponse(note, 201);
}