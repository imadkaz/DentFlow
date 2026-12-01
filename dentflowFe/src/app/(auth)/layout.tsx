import type { ReactNode } from "react";
import { Suspense } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<p className="p-6 text-sm text-muted">Loading…</p>}>{children}</Suspense>;
}