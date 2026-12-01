import { getMockContext, errorResponse, jsonResponse } from "@/lib/mock/request";
import { mockStore } from "@/lib/mock/store";
import { getStore } from "@/lib/mock/store";

export async function GET(req: Request) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const doctorId = new URL(req.url).searchParams.get("doctor_id") ?? undefined;
  const appointments = mockStore.listAppointments(ctx.clinic.id, doctorId ?? undefined);
  const store = getStore();
  const enriched = appointments.map((a) => {
    const patient = store.patients.find((p) => p.id === a.patient_id);
    const doctor = store.users.find((u) => u.id === a.doctor_user_id);
    return {
      ...a,
      patient_name: patient?.name ?? "—",
      doctor_name: doctor ? `${doctor.first_name} ${doctor.last_name}` : "—",
    };
  });
  return jsonResponse(enriched);
}

export async function POST(req: Request) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const body = (await req.json()) as Record<string, unknown>;
  try {
    const apt = mockStore.saveAppointment(ctx.clinic.id, {
      patient_id: String(body.patient_id),
      doctor_user_id: String(body.doctor_user_id),
      procedure: String(body.procedure ?? "Visit"),
      starts_at: String(body.starts_at),
      duration_min: Number(body.duration_min ?? 30),
      status: body.status as never,
      notes: body.notes ? String(body.notes) : null,
    });
    return jsonResponse(apt, 201);
  } catch (e) {
    const err = e as Error & { status?: number };
    return errorResponse(err.message, err.status ?? 500);
  }
}