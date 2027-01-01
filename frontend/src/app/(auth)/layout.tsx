import { Logo } from '@/shared/components/logo';
import { PublicOnly } from '@/features/auth/presentation/guards';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="relative m-3 hidden flex-col justify-between overflow-hidden rounded-[28px] bg-gradient-to-b from-[#dbe7f9] via-[#bcd0f1] to-[#93b2e8] p-10 lg:flex">
        <Logo />
        <div className="relative z-10 max-w-md">
          <p className="text-5xl font-light leading-[1.05] tracking-tight">
            A calmer front desk.
            <br />
            <span className="font-semibold">A fuller chair schedule.</span>
          </p>
          <p className="relative z-10 mb-16 mt-5 text-ink/70">
            Patients, appointments, treatment plans and payments in one place, built for dental clinics.
          </p>
        </div>
        <p
          aria-hidden
          className="pointer-events-none absolute -bottom-16 left-1/2 -translate-x-1/2 select-none whitespace-nowrap text-[7rem] font-semibold leading-none tracking-tighter text-white/20"
        >
          DentFlow
        </p>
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
