import { getMockContext, errorResponse, jsonResponse } from "@/lib/mock/request";
import { mockStore } from "@/lib/mock/store";
import type { PaymentMethod } from "@/types";

type Params = { params: Promise<{ invoiceId: string }> };

export async function POST(req: Request, { params }: Params) {
  const ctx = await getMockContext();
  if (!ctx) return errorResponse("Unauthorized", 401);
  const { invoiceId } = await params;
  const body = (await req.json()) as Record<string, unknown>;
  try {
    const result = mockStore.recordPayment(
      invoiceId,
      String(body.amount),
      body.method as PaymentMethod,
      body.reference ? String(body.reference) : null,
      ctx.user.id,
    );
    return jsonResponse(result, 201);
  } catch (e) {
    const err = e as Error & { status?: number };
    return errorResponse(err.message, err.status ?? 400);
  }
}