import { getMockContext, errorResponse, jsonResponse } from "@/lib/mock/request";
import { mockStore } from "@/lib/mock/store";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const { id } = await params;
  const patient = mockStore.getPatient(ctx.clinic.id, id);
  if (!patient) return errorResponse("Not found", 404);
  return jsonResponse(patient);
}

export async function PATCH(req: Request, { params }: Params) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const { id } = await params;
  const body = (await req.json()) as Record<string, unknown>;
  const patient = mockStore.upsertPatient(ctx.clinic.id, {
    id,
    name: body.name ? String(body.name) : undefined,
    initials: body.initials ? String(body.initials) : undefined,
    email: body.email !== undefined ? (body.email ? String(body.email) : null) : undefined,
    phone: body.phone !== undefined ? (body.phone ? String(body.phone) : null) : undefined,
    address: body.address !== undefined ? (body.address ? String(body.address) : null) : undefined,
    date_of_birth:
      body.date_of_birth !== undefined
        ? body.date_of_birth
          ? String(body.date_of_birth)
          : null
        : undefined,
    status: body.status as never,
  });
  return jsonResponse(patient);
}

export async function DELETE(_req: Request, { params }: Params) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const { id } = await params;
  const ok = mockStore.archivePatient(ctx.clinic.id, id);
  if (!ok) return errorResponse("Not found", 404);
  return jsonResponse({ ok: true });
}