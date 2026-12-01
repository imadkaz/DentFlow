import type { Clinic, Location, Plan, Subscription } from "@/types";
import { apiRequest } from "./http";

export const clinicApi = {
  get(clinicId: string) {
    return apiRequest<Clinic>("/api/clinic", { clinicId });
  },
  update(body: Partial<Clinic>, clinicId: string) {
    return apiRequest<Clinic>("/api/clinic", { method: "PATCH", body, clinicId });
  },
  locations(clinicId: string) {
    return apiRequest<Location[]>("/api/locations", { clinicId });
  },
  saveLocation(body: Record<string, unknown>, clinicId: string) {
    return apiRequest<Location>("/api/locations", {
      method: "POST",
      body,
      clinicId,
    });
  },
  deleteLocation(id: string, clinicId: string) {
    return apiRequest<{ ok: boolean }>(`/api/locations/${id}`, {
      method: "DELETE",
      clinicId,
    });
  },
  plans() {
    return apiRequest<Plan[]>("/api/plans");
  },
  subscription(clinicId: string) {
    return apiRequest<{ subscription: Subscription | undefined; plan: Plan | null }>(
      "/api/subscription",
      { clinicId },
    );
  },
  updateSubscription(body: Record<string, unknown>, clinicId: string) {
    return apiRequest<Subscription>("/api/subscription", {
      method: "PATCH",
      body,
      clinicId,
    });
  },
};