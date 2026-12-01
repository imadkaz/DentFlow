import { cookies } from "next/headers";
import { mockStore } from "./store";

export const SESSION_COOKIE = "df_session";

export async function getMockContext() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value ?? null;
  return mockStore.getContext(token);
}

export function jsonResponse(data: unknown, status = 200) {
  return Response.json(data, { status });
}

export function errorResponse(message: string, status: number) {
  return Response.json({ message }, { status });
}