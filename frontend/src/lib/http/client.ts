import { ApiError } from './errors';
import { sessionStore } from './session-store';

export const API_BASE = '/api';

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestOptions {
  method?: Method;
  body?: unknown;
  /** Public endpoints (login, plans...) skip the Bearer token and the 401 retry. */
  auth?: boolean;
  signal?: AbortSignal;
}

interface Tokens {
  accessToken: string;
  refreshToken: string;
}

let refreshInFlight: Promise<boolean> | null = null;

/**
 * Rotating refresh tokens: using an old one twice is treated as theft by the backend and
 * kills the whole session. So refreshes are serialized:
 *  - in this tab: one shared promise (single-flight)
 *  - across tabs: a Web Lock; inside the lock we re-read the latest token from storage
 */
export function refreshSession(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = withCrossTabLock(doRefresh).finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

async function withCrossTabLock<T>(fn: () => Promise<T>): Promise<T> {
  const locks = typeof navigator !== 'undefined' ? navigator.locks : undefined;
  if (locks) return locks.request('df-refresh', fn);
  return fn();
}

async function doRefresh(): Promise<boolean> {
  const refreshToken = sessionStore.getRefreshToken();
  if (!refreshToken) return false;
  const res = await fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
  if (!res.ok) {
    sessionStore.clear();
    return false;
  }
  const tokens = (await res.json()) as Tokens;
  sessionStore.setTokens(tokens);
  return true;
}

async function send(path: string, opts: RequestOptions): Promise<Response> {
  const headers: Record<string, string> = {};
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
  if (opts.auth !== false) {
    const token = sessionStore.getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const clinicId = sessionStore.getClinicId();
    if (clinicId) headers['x-clinic-id'] = clinicId;
  }
  return fetch(`${API_BASE}${path}`, {
    method: opts.method ?? 'GET',
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    signal: opts.signal,
  });
}

async function toError(res: Response): Promise<ApiError> {
  let message = res.statusText || 'Request failed';
  try {
    const data = (await res.json()) as { message?: unknown };
    if (typeof data.message === 'string') message = data.message;
  } catch {
    /* non-JSON body */
  }
  return new ApiError(res.status, message);
}

export async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  let res = await send(path, opts);

  if (res.status === 401 && opts.auth !== false) {
    // The token may just have expired: refresh once and replay.
    if (await refreshSession()) res = await send(path, opts);
  }

  if (!res.ok) throw await toError(res);
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const http = {
  get: <T>(path: string, opts?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...opts, method: 'GET' }),
  post: <T>(path: string, body?: unknown, opts?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...opts, method: 'POST', body: body ?? {} }),
  put: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PUT', body: body ?? {} }),
  patch: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PATCH', body: body ?? {} }),
  delete: <T = void>(path: string) => request<T>(path, { method: 'DELETE' }),
};
