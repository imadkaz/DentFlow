'use client';

import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { sessionStore } from '@/lib/http/session-store';
import { SessionService } from '../application/session-service';
import { authRepository } from '../infrastructure/auth.repository';
import type { LoginInput, SignupInput } from '../domain/schemas';
import type { Me, Role } from '../domain/types';

type Status = 'loading' | 'authenticated' | 'anonymous';

interface AuthContextValue {
  status: Status;
  me: Me | null;
  role: Role | undefined;
  clinicId: string | undefined;
  clinicName: string | undefined;
  /** false when the subscription blocks writes (trial over / unpaid). */
  writable: boolean;
  login(input: LoginInput): Promise<void>;
  signup(input: SignupInput): Promise<void>;
  logout(): Promise<void>;
  switchClinic(clinicId: string): Promise<void>;
  reloadMe(): Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const service = new SessionService(authRepository);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [me, setMe] = useState<Me | null>(null);
  const queryClient = useQueryClient();
  const started = useRef(false);

  const apply = useCallback((next: Me | null) => {
    setMe(next);
    setStatus(next ? 'authenticated' : 'anonymous');
  }, []);

  useEffect(() => {
    if (started.current) return; // React strict mode runs effects twice in dev
    started.current = true;
    service.restore().then(apply);
  }, [apply]);

  // A failed refresh anywhere (any request, any tab) ends the session.
  useEffect(
    () =>
      sessionStore.onCleared(() => {
        queryClient.clear();
        apply(null);
      }),
    [apply, queryClient],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      me,
      role: me?.current.role,
      clinicId: me?.current.clinicId,
      clinicName: me?.memberships.find((m) => m.clinicId === me.current.clinicId)?.clinicName,
      writable: me?.writable ?? false,
      async login(input) {
        apply(await service.login(input));
      },
      async signup(input) {
        apply(await service.signup(input));
      },
      async logout() {
        await service.logout();
        queryClient.clear();
        apply(null);
      },
      async switchClinic(clinicId) {
        service.switchClinic(clinicId);
        queryClient.clear(); // every cached list belongs to the previous clinic
        apply(await service.restore());
      },
      async reloadMe() {
        const next = await service.restore();
        apply(next);
      },
    }),
    [status, me, apply, queryClient],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
