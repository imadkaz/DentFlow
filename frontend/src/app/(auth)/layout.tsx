import { Logo } from '@/shared/components/logo';
import { PublicOnly } from '@/features/auth/presentation/guards';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-brand p-12 text-white lg:flex">
        <Logo />
        <div className="relative z-10 max-w-md">
          <p className="font-[family-name:var(--font-display)] text-4xl leading-tight">
            A calmer front desk. A fuller chair schedule.
          </p>
          <p className="mt-4 text-white/80">
            Patients, appointments, treatment plans and payments in one place — built for dental clinics.
          </p>
        </div>
        <div aria-hidden className="absolute -bottom-24 -right-24 size-96 rounded-full bg-white/10" />
        <div aria-hidden className="absolute -top-16 right-24 size-48 rounded-full bg-amber/30" />
      </div>
      <main className="flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <PublicOnly>{children}</PublicOnly>
        </div>
      </main>
    </div>
  );
}
