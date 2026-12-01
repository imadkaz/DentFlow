import { mockStore } from "@/lib/mock/store";
import { SESSION_COOKIE, errorResponse, jsonResponse } from "@/lib/mock/request";

export async function POST(req: Request) {
  const body = (await req.json()) as { email?: string; password?: string };
  if (!body.email || !body.password) {
    return errorResponse("Email and password required", 400);
  }
  const result = mockStore.login(body.email, body.password);
  if (!result) return errorResponse("Invalid credentials", 401);
  const res = jsonResponse(result);
  res.headers.set(
    "Set-Cookie",
    `${SESSION_COOKIE}=${result.token}; Path=/; HttpOnly; SameSite=Lax`,
  );
  return res;
}