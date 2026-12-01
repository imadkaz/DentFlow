import type { MeResponse } from "@/types";
import { apiRequest } from "./http";

export const authApi = {
  login(input: { email: string; password: string }) {
    return apiRequest<{ token: string; me: MeResponse }>("/api/auth/login", {
      method: "POST",
      body: input,
    });
  },
  logout() {
    return apiRequest<{ ok: boolean }>("/api/auth/logout", { method: "POST" });
  },
  signup(input: Record<string, unknown>) {
    return apiRequest<{ token: string; me: MeResponse }>("/api/auth/signup", {
      method: "POST",
      body: input,
    });
  },
  me() {
    return apiRequest<MeResponse>("/api/me");
  },
  setClinic(clinicId: string) {
    return apiRequest<{ ok: boolean }>("/api/me/clinic", {
      method: "POST",
      body: { clinic_id: clinicId },
    });
  },
};