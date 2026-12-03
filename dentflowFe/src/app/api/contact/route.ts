import { contactSchema } from "@/lib/schemas/contact";
import { errorResponse, jsonResponse } from "@/lib/mock/request";

/** Validates a marketing contact note. The demo does not store or email it. */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return errorResponse("Invalid request", 400);
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse("Check the form and try again", 400);
  }

  return jsonResponse({ ok: true });
}
