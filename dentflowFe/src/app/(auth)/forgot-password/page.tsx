import Link from "next/link";
import { Button } from "@/components/ui/button";

/** UI-only until POST /api/auth/forgot-password exists. */
export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-[var(--shadow-card)]">
        <h1 className="font-heading text-xl font-semibold">Reset password</h1>
        <p className="mt-2 text-sm text-muted max-w-[65ch]">
          Password reset is not wired to the API yet. Contact support or use your clinic
          admin to reset access.
        </p>
        <Button asChild className="mt-6">
          <Link href="/login">Back to sign in</Link>
        </Button>
      </div>
    </div>
  );
}