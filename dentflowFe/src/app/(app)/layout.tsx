import type { ReactNode } from "react";
import { Suspense } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { ClinicGuard } from "@/components/auth/clinic-guard";
import { MembershipProvider } from "@/context/membership-context";

/** Client data (auth, dashboard) — skip Next 16 instant-nav dev validation. */
export const instant = false;

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <MembershipProvider>
      <Suspense fallback={<p className="p-6 text-sm text-muted">Loading…</p>}>
        <ClinicGuard>
          <AppShell>{children}</AppShell>
        </ClinicGuard>
      </Suspense>
    </MembershipProvider>
  );
}