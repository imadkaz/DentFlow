'use client';

import { can, type Permission } from '../domain/permissions';
import { useAuth } from './auth-provider';

/** Hook form: `const canCreate = useCan('patient.create')`. UX only, the server enforces. */
export function useCan(permission: Permission): boolean {
  const { role } = useAuth();
  return can(role, permission);
}

/** Component form: renders children only when the role may do it. */
export function Can({ permission, children }: { permission: Permission; children: React.ReactNode }) {
  return useCan(permission) ? <>{children}</> : null;
}
