import { refreshSession } from '@/lib/http/client';
import { sessionStore } from '@/lib/http/session-store';
import type { AuthRepository } from '../infrastructure/auth.repository';
import type { AuthResponse, Me } from '../domain/types';
import type { LoginInput, SignupInput } from '../domain/schemas';

/**
 * Orchestrates "who is logged in". Knows nothing about React or fetch: it depends on the
 * AuthRepository interface and the session store, so it is unit-testable with a fake.
 */
export class SessionService {
  constructor(private readonly repo: AuthRepository) {}

  async login(input: LoginInput): Promise<Me> {
    return this.begin(await this.repo.login(input));
  }

  async signup(input: SignupInput): Promise<Me> {
    return this.begin(await this.repo.signup(input));
  }

  /** App start: no access token in memory, but maybe a refresh token from a previous visit. */
  async restore(): Promise<Me | null> {
    if (!sessionStore.getRefreshToken()) return null;
    if (!sessionStore.getAccessToken() && !(await refreshSession())) return null;
    try {
      return await this.repo.me();
    } catch {
      sessionStore.clear();
      return null;
    }
  }

  async logout(): Promise<void> {
    const refreshToken = sessionStore.getRefreshToken();
    sessionStore.clear();
    if (refreshToken) {
      try {
        await this.repo.logout(refreshToken);
      } catch {
        /* the local session is gone either way */
      }
    }
  }

  switchClinic(clinicId: string) {
    sessionStore.setClinicId(clinicId);
  }

  private async begin(res: AuthResponse): Promise<Me> {
    sessionStore.setTokens({ accessToken: res.accessToken, refreshToken: res.refreshToken });
    const chosen = sessionStore.getClinicId();
    const stillMember = res.memberships.some((m) => m.clinicId === chosen);
    if (!stillMember) sessionStore.setClinicId(res.memberships[0]?.clinicId ?? null);
    return this.repo.me();
  }
}
