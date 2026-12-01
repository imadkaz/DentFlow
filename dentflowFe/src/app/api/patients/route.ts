import { getMockContext, errorResponse, jsonResponse } from "@/lib/mock/request";
import { mockStore } from "@/lib/mock/store";
import type { PatientListItem } from "@/types";
import { compareMoney } from "@/lib/money";

export async function GET(req: Request) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").toLowerCase();
  const status = searchParams.get("status");
  const sort = searchParams.get("sort") ?? "name";
  const page = Number(searchParams.get("page") ?? "1");
  const pageSize = Number(searchParams.get("page_size") ?? "10");

  let data = mockStore.listPatients(ctx.clinic.id);
  if (q) {
    data = data.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.phone ?? "").includes(q) ||
        (p.email ?? "").toLowerCase().includes(q),
    );
  }
  if (status) data = data.filter((p) => p.status === status);

  const sorted = [...data].sort((a, b) => {
    if (sort === "balance")
      return compareMoney(b.balance, a.balance);
    if (sort === "last_visit")
      return (b.last_visit ?? "").localeCompare(a.last_visit ?? "");
    return a.name.localeCompare(b.name);
  });

  const start = (page - 1) * pageSize;
  const slice = sorted.slice(start, start + pageSize);

  return jsonResponse({
    data: slice as PatientListItem[],
    page,
    page_size: pageSize,
    total: sorted.length,
  });
}

export async function POST(req: Request) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const body = (await req.json()) as Record<string, unknown>;
  const patient = mockStore.upsertPatient(ctx.clinic.id, {
    name: String(body.name ?? ""),
    initials: body.initials ? String(body.initials) : undefined,
    email: body.email ? String(body.email) : null,
    phone: body.phone ? String(body.phone) : null,
    address: body.address ? String(body.address) : null,
    date_of_birth: body.date_of_birth ? String(body.date_of_birth) : null,
    status: (body.status as "new") ?? "new",
  });
  return jsonResponse(patient, 201);
}