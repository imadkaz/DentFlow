import { nextId } from "@/lib/mock/ids";
import { SESSION_COOKIE, jsonResponse, errorResponse } from "@/lib/mock/request";
import { mockStore } from "@/lib/mock/store";

/** Mock signup — seeds a clinic owner; replace with POST /api/auth/signup. */
export async function POST(req: Request) {
  const body = (await req.json()) as Record<string, unknown>;
  const email = String(body.email ?? "");
  if (!email) return errorResponse("Email required", 400);
  const token = nextId("tok");
  const login = mockStore.login("dr.smith@brightsmile.demo", "demo");
  if (!login) return errorResponse("Signup failed", 500);
  const res = jsonResponse({ ...login, token });
  res.headers.set(
    "Set-Cookie",
    `${SESSION_COOKIE}=${login.token}; Path=/; HttpOnly; SameSite=Lax`,
  );
  void body;
  return res;
}