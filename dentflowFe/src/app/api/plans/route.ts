import { mockStore } from "@/lib/mock/store";
import { jsonResponse } from "@/lib/mock/request";

export async function GET() {
  return jsonResponse(mockStore.getPlans());
}