import { CalendarCheck, ClipboardList, CreditCard, ShieldCheck, SmilePlus, Users } from 'lucide-react';
import Link from 'next/link';
import { Pricing } from '@/features/auth/presentation/pricing';
import { Logo } from '@/shared/components/logo';

const FEATURES = [
  { icon: Users, title: 'Patient records', text: 'One profile per patient: contact details, medical history and a visual tooth chart.' },
  { icon: CalendarCheck, title: 'Smart scheduling', text: 'Book by doctor and time. Double-bookings are caught before they happen.' },
  { icon: ClipboardList, title: 'Treatment plans', text: 'Break treatments into ordered stages and follow their progress.' },
  { icon: CreditCard, title: 'Billing & instalments', text: 'Invoices per instalment, payments by method, balances always up to date.' },
  { icon: ShieldCheck, title: 'Roles that make sense', text: 'Owners, admins, doctors and receptionists each see and do what they should.' },
  { icon: SmilePlus, title: 'Made for clinics', text: 'No clutter. Everything your front desk needs, nothing it does not.' },
];

export default function LandingPage() {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
          <Logo />
          <nav aria-label="Primary" className="flex items-center gap-2 text-sm">
            <a href="#features" className="hidden px-3 py-2 text-muted hover:text-ink sm:block">
              Features
            </a>
            <a href="#pricing" className="hidden px-3 py-2 text-muted hover:text-ink sm:block">
              Pricing
            </a>
            <Link href="/login" className="px-3 py-2 font-medium hover:text-brand-strong">
              Log in
            </Link>
            <Link href="/signup" className="rounded-xl bg-brand px-4 py-2 font-medium text-white hover:bg-brand-strong">
              Start free
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-8 sm:pt-24">
          <p className="mb-4 inline-block rounded-full bg-amber-soft px-3 py-1 text-xs font-medium text-warn">
            14 days free · no card needed
          </p>
          <h1 className="max-w-3xl font-[family-name:var(--font-display)] text-5xl leading-[1.05] sm:text-6xl">
            The calm way to run a <span className="text-brand">dental clinic</span>.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted">
            Patients, appointments, treatment plans and payments in one tidy workspace — so your team spends its day on
            people, not paperwork.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/signup" className="rounded-xl bg-brand px-6 py-3 font-medium text-white hover:bg-brand-strong">
              Create your clinic
            </Link>
            <a href="#features" className="rounded-xl border border-line bg-surface px-6 py-3 font-medium hover:bg-soft">
              See how it works
            </a>
          </div>
        </section>

        <section id="features" className="border-y border-line bg-surface py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <h2 className="font-[family-name:var(--font-display)] text-3xl">Everything the front desk needs</h2>
            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <div key={title}>
                  <span className="mb-3 flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand-strong">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-1 text-sm text-muted">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="mx-auto max-w-6xl px-4 py-20 sm:px-8">
          <h2 className="font-[family-name:var(--font-display)] text-3xl">Simple pricing</h2>
          <p className="mb-10 mt-2 text-muted">Every new clinic starts with a 14-day free trial of Pro.</p>
          <Pricing />
        </section>
      </main>

      <footer className="border-t border-line py-8 text-center text-sm text-muted">
        © {new Date().getFullYear()} DentFlow
      </footer>
    </>
  );
}
