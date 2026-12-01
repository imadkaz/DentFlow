import type { Appointment, AppointmentNote, AppointmentWithPatient } from "@/types";
import { apiRequest } from "./http";

export const appointmentsApi = {
  list(clinicId: string, doctorId?: string) {
    const q = doctorId ? `?doctor_id=${doctorId}` : "";
    return apiRequest<AppointmentWithPatient[]>(`/api/appointments${q}`, {
      clinicId,
    });
  },
  create(body: Record<string, unknown>, clinicId: string) {
    return apiRequest<Appointment>("/api/appointments", {
      method: "POST",
      body,
      clinicId,
    });
  },
  update(id: string, body: Record<string, unknown>, clinicId: string) {
    return apiRequest<Appointment>(`/api/appointments/${id}`, {
      method: "PATCH",
      body,
      clinicId,
    });
  },
  remove(id: string, clinicId: string) {
    return apiRequest<{ ok: boolean }>(`/api/appointments/${id}`, {
      method: "DELETE",
      clinicId,
    });
  },
  checkConflict(body: Record<string, unknown>, clinicId: string) {
    return apiRequest<{ conflict: boolean; next_slot: string | null }>(
      "/api/appointments/conflict",
      { method: "POST", body, clinicId },
    );
  },
  listNotes(id: string, clinicId: string) {
    return apiRequest<AppointmentNote[]>(`/api/appointments/${id}/notes`, {
      clinicId,
    });
  },
  addNote(id: string, body: { body: string }, clinicId: string) {
    return apiRequest<AppointmentNote>(`/api/appointments/${id}/notes`, {
      method: "POST",
      body,
      clinicId,
    });
  },
};