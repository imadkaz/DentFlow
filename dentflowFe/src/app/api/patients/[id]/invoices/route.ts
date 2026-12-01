import { getMockContext, errorResponse, jsonResponse } from "@/lib/mock/request";
import { mockStore } from "@/lib/mock/store";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const { id } = await params;
  return jsonResponse(mockStore.listInvoices(ctx.clinic.id, id));
}