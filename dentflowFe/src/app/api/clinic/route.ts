import { getMockContext, errorResponse, jsonResponse } from "@/lib/mock/request";
import { getStore } from "@/lib/mock/store";

export async function GET() {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  return jsonResponse(ctx.clinic);
}

export async function PATCH(req: Request) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const body = (await req.json()) as Record<string, unknown>;
  const store = getStore();
  const idx = store.clinics.findIndex((c) => c.id === ctx.clinic.id);
  store.clinics[idx] = {
    ...store.clinics[idx],
    name: body.name ? String(body.name) : store.clinics[idx].name,
    phone: body.phone !== undefined ? (body.phone ? String(body.phone) : null) : store.clinics[idx].phone,
    email: body.email !== undefined ? (body.email ? String(body.email) : null) : store.clinics[idx].email,
    logo_url:
      body.logo_url !== undefined
        ? body.logo_url
          ? String(body.logo_url)
          : null
        : store.clinics[idx].logo_url,
    currency: (body.currency as typeof ctx.clinic.currency) ?? store.clinics[idx].currency,
  };
  return jsonResponse(store.clinics[idx]);
}