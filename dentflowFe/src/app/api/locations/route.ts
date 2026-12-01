import { getMockContext, errorResponse, jsonResponse } from "@/lib/mock/request";
import { getStore } from "@/lib/mock/store";
import { nextId } from "@/lib/mock/ids";

export async function GET() {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const store = getStore();
  return jsonResponse(store.locations.filter((l) => l.clinic_id === ctx.clinic.id));
}

export async function POST(req: Request) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const body = (await req.json()) as Record<string, unknown>;
  const store = getStore();
  const row = {
    id: body.id ? String(body.id) : nextId("loc"),
    clinic_id: ctx.clinic.id,
    name: String(body.name ?? "Branch"),
    address: String(body.address ?? ""),
    city: String(body.city ?? ""),
    state: body.state ? String(body.state) : null,
    zip: body.zip ? String(body.zip) : null,
    created_at: new Date().toISOString(),
  };
  const existing = store.locations.findIndex((l) => l.id === row.id);
  if (existing >= 0) store.locations[existing] = { ...store.locations[existing], ...row };
  else store.locations.push(row);
  return jsonResponse(row, existing >= 0 ? 200 : 201);
}