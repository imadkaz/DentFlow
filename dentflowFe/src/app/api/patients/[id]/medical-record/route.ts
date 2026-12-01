import { getMockContext, errorResponse, jsonResponse } from "@/lib/mock/request";
import { mockStore } from "@/lib/mock/store";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const { id } = await params;
  const record = mockStore.getMedicalRecord(id);
  if (!record) return errorResponse("Not found", 404);
  return jsonResponse(record);
}

export async function PUT(req: Request, { params }: Params) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const { id } = await params;
  const body = (await req.json()) as Record<string, unknown>;
  const record = mockStore.saveMedicalRecord(id, {
    allergies: body.allergies as string[],
    conditions: body.conditions as string[],
    medications: body.medications as string[],
    blood_type: body.blood_type ? String(body.blood_type) : null,
    notes: body.notes ? String(body.notes) : null,
  });
  return jsonResponse(record);
}