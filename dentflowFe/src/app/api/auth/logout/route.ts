import { cookies } from "next/headers";
import { mockStore } from "@/lib/mock/store";
import { SESSION_COOKIE, jsonResponse } from "@/lib/mock/request";

export async function POST() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) mockStore.logout(token);
  const res = jsonResponse({ ok: true });
  res.headers.set(
    "Set-Cookie",
    `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`,
  );
  return res;
}