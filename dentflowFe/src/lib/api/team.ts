import type { TeamMember } from "@/types";
import { apiRequest } from "./http";

export const teamApi = {
  list(clinicId: string) {
    return apiRequest<TeamMember[]>("/api/team", { clinicId });
  },
  add(body: Record<string, unknown>, clinicId: string) {
    return apiRequest<TeamMember>("/api/team", { method: "POST", body, clinicId });
  },
  update(id: string, body: Record<string, unknown>, clinicId: string) {
    return apiRequest<TeamMember>(`/api/team/${id}`, {
      method: "PATCH",
      body,
      clinicId,
    });
  },
  remove(id: string, clinicId: string) {
    return apiRequest<{ ok: boolean }>(`/api/team/${id}`, {
      method: "DELETE",
      clinicId,
    });
  },
};