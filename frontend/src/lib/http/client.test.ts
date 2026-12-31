import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { http } from './client';
import { ApiError } from './errors';

import { sessionStore } from './session-store';

const json = (status: number, body?: unknown) =>
  new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

/** Awaits a promise that must reject and returns the rejection. */
const rejection = (p: Promise<unknown>) =>
  p.then(
    () => {
      throw new Error('expected the request to fail');
    },
    (e: unknown) => e as ApiError,
  );

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  sessionStore.setTokens({ accessToken: 'old-access', refreshToken: 'refresh-1' });
  sessionStore.setClinicId('clinic-1');
});
afterEach(() => {
  vi.unstubAllGlobals();
  sessionStore.clear();
});

describe('http client', () => {
  it('sends the Bearer token and the clinic header', async () => {
    fetchMock.mockResolvedValueOnce(json(200, []));
    await http.get('/patients');
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('/api/patients');
    expect(init.headers.Authorization).toBe('Bearer old-access');
    expect(init.headers['x-clinic-id']).toBe('clinic-1');
  });

  it('turns the backend {message} into an ApiError with the status', async () => {
    fetchMock.mockResolvedValueOnce(json(409, { message: 'Doctor already has an overlapping appointment' }));
    const err = await rejection(http.post('/appointments', {}));
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(409);
    expect(err.isConflict).toBe(true);
    expect(err.message).toMatch(/overlapping/);
  });

  it('handles 204 without a body', async () => {
    fetchMock.mockResolvedValueOnce(json(204));
    await expect(http.delete('/patients/1')).resolves.toBeUndefined();
  });

  it('refreshes once on 401, stores the rotated tokens and replays the request', async () => {
    fetchMock
      .mockResolvedValueOnce(json(401, { message: 'expired' }))
      .mockResolvedValueOnce(json(200, { accessToken: 'new-access', refreshToken: 'refresh-2', expiresIn: 900 }))
      .mockResolvedValueOnce(json(200, [{ id: 'p1' }]));
    await expect(http.get('/patients')).resolves.toEqual([{ id: 'p1' }]);
    expect(sessionStore.getAccessToken()).toBe('new-access');
    expect(sessionStore.getRefreshToken()).toBe('refresh-2');
    expect(fetchMock.mock.calls[2]![1].headers.Authorization).toBe('Bearer new-access');
  });

  it('single-flight: simultaneous 401s trigger ONE refresh (a second one would look like token theft)', async () => {
    let refreshCalls = 0;
    fetchMock.mockImplementation(async (url: string, init: RequestInit & { headers: Record<string, string> }) => {
      if (url === '/api/auth/refresh') {
        refreshCalls++;
        await new Promise((r) => setTimeout(r, 10));
        return json(200, { accessToken: 'new-access', refreshToken: 'refresh-2', expiresIn: 900 });
      }
      return init.headers.Authorization === 'Bearer new-access' ? json(200, { ok: true }) : json(401, { message: 'expired' });
    });
    await Promise.all([http.get('/patients'), http.get('/doctors'), http.get('/auth/me')]);
    expect(refreshCalls).toBe(1);
  });

  it('ends the session when the refresh is rejected', async () => {
    const cleared = vi.fn();
    const off = sessionStore.onCleared(cleared);
    fetchMock.mockResolvedValueOnce(json(401, { message: 'expired' })).mockResolvedValueOnce(json(401, { message: 'Invalid refresh token' }));
    await expect(http.get('/patients')).rejects.toMatchObject({ status: 401 });
    expect(cleared).toHaveBeenCalled();
    expect(sessionStore.getRefreshToken()).toBeNull();
    off();
  });

  it('does not try to refresh for public endpoints (a wrong password is a plain 401)', async () => {
    fetchMock.mockResolvedValueOnce(json(401, { message: 'Invalid email or password' }));
    await expect(http.post('/auth/login', {}, { auth: false })).rejects.toMatchObject({ message: 'Invalid email or password' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('flags 402 as subscription required', async () => {
    fetchMock.mockResolvedValueOnce(json(402, { message: 'Subscription required' }));
    const err = await rejection(http.post('/patients', {}));
    expect(err.isSubscriptionRequired).toBe(true);
  });
});
