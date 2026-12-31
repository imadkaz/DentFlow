import { RequireAuth } from '@/features/auth/presentation/guards';
import { AppShell } from '@/shared/components/shell/app-shell';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <AppShell>{children}</AppShell>
    </RequireAuth>
  );
}
