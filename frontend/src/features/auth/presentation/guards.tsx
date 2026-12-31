'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Spinner } from '@/shared/components/ui/states';
import { useAuth } from './auth-provider';

/** Pages of the clinic app: anonymous visitors are sent to /login. */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (status === 'anonymous') router.replace('/login');
  }, [status, router]);
  if (status !== 'authenticated') return <Spinner label="Loading your clinic" />;
  return <>{children}</>;
}

/** Login / signup: someone already logged in goes straight to the dashboard. */
export function PublicOnly({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (status === 'authenticated') router.replace('/dashboard');
  }, [status, router]);
  if (status === 'loading' || status === 'authenticated') return <Spinner />;
  return <>{children}</>;
}
