import { ArrowRight, CalendarCheck, ClipboardList, CreditCard, ShieldCheck, Users } from 'lucide-react';
import Link from 'next/link';
import { Pricing } from '@/features/auth/presentation/pricing';
import { Logo } from '@/shared/components/logo';

const FACTS = [
  { value: '14', label: 'days free, no card' },
  { value: '4', label: 'staff roles built in' },
  { value: '32', label: 'teeth in the chart' },
  { value: '1', label: 'place for the whole clinic' },
];

const SERVICES = [
  {
    icon: Users,
    title: 'Patient records',
    text: 'Contact details, medical history and a visual tooth chart with every finding on a timeline.',
  },
  {
    icon: CalendarCheck,
    title: 'Scheduling that prevents clashes',
    text: 'A weekly calendar per doctor. Double-bookings are caught before they are saved.',
  },
  {
    icon: ClipboardList,
    title: 'Treatment plans',
    text: 'Split long treatments into ordered stages and watch the progress bar fill up.',
  },
  {
    icon: CreditCard,
    title: 'Instalments & payments',
    text: 'One invoice per instalment, payments by method, balances that are always right.',
  },
];

export default function LandingPage() {
  return (
    <main className="mx-auto max-w-7xl p-3 sm:p-5">
      {/* hero card */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-b from-[#dbe7f9] via-[#bcd0f1] to-[#93b2e8]">
        <header className="relative z-20 mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
          <Logo />
          <nav aria-label="Primary" className="flex items-center gap-1 text-sm sm:gap-2">
            <a href="#services" className="hidden rounded-full px-4 py-2 hover:bg-white/40 sm:block">
              Features
            </a>
            <a href="#pricing" className="hidden rounded-full px-4 py-2 hover:bg-white/40 sm:block">
              Pricing
            </a>
            <Link href="/login" className="rounded-full bg-white/70 px-4 py-2 font-medium hover:bg-white">
              Log in
            </Link>
            <Link href="/signup" className="rounded-full bg-ink px-4 py-2 font-medium text-white hover:bg-ink/85">
              Start free
            </Link>
          </nav>
        </header>

        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-8 px-5 pb-20 pt-10 sm:px-8 sm:pb-40 sm:pt-16 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1.5 text-xs font-medium">
              <span className="size-1.5 rounded-full bg-brand" aria-hidden /> Built for dental clinics
            </span>
            <h1 className="mt-6 text-5xl font-light leading-[1.02] tracking-tight sm:text-7xl">
              Run a calmer
              <br />
              <span className="font-semibold">dental clinic.</span>
            </h1>
            <p className="mt-6 max-w-md text-base text-ink/70">
              Patients, appointments, treatment plans and payments in one tidy workspace, so your team spends the day
              on people, not paperwork.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-white hover:bg-ink/85"
              >
                Create your clinic <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a href="#services" className="rounded-full bg-white/70 px-6 py-3.5 text-sm font-medium hover:bg-white">
                See how it works
              </a>
            </div>
          </div>

          <ToothArt />
        </div>

        <p
          aria-hidden
          className="pointer-events-none absolute -bottom-8 sm:-bottom-24 left-1/2 -translate-x-1/2 select-none whitespace-nowrap text-[9rem] font-semibold leading-none tracking-tighter text-white/20 sm:text-[16rem]"
        >
          DentFlow
        </p>
      </section>

      {/* facts */}
      <section aria-label="At a glance" className="mx-auto grid max-w-5xl grid-cols-2 gap-y-8 px-4 py-14 sm:grid-cols-4">
        {FACTS.map((f) => (
          <div key={f.label} className="flex items-baseline gap-3">
            <span className="text-5xl font-light tracking-tight">{f.value}</span>
            <span className="max-w-24 text-xs leading-tight text-muted">{f.label}</span>
          </div>
        ))}
      </section>

      {/* services */}
      <section id="services" className="rounded-[28px] bg-ink p-6 text-white sm:p-12">
        <div className="grid gap-6 lg:grid-cols-2">
          <h2 className="text-3xl font-light leading-tight tracking-tight sm:text-4xl">
            Everything the front desk needs,
            <br />
            <span className="font-semibold">nothing it does not.</span>
          </h2>
          <p className="max-w-md self-end text-sm text-white/60">
            Owners, admins, doctors and receptionists each see and do exactly what their role allows, so mistakes stay
            small and everyone stays focused.
          </p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <span className="mb-10 flex size-11 items-center justify-center rounded-xl bg-white/10 text-sky">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-white/60">{text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* roles callout */}
      <section className="my-5 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-[28px] bg-surface p-8 sm:p-12">
          <h2 className="text-3xl font-light leading-tight tracking-tight sm:text-4xl">
            Your whole team,
            <br />
            <span className="font-semibold">one source of truth.</span>
          </h2>
          <p className="mt-4 max-w-md text-sm text-muted">
            Every change is tied to a person with a role. Switch between clinics in one click if you run more than
            one.
          </p>
          <ul className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
            {['Owner and admin', 'Doctor', 'Receptionist', 'Multi-clinic ready'].map((r) => (
              <li key={r} className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-brand" aria-hidden /> {r}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col justify-between rounded-[28px] bg-gradient-to-b from-[#dbe7f9] to-[#a9c4ef] p-8 sm:p-12">
          <span className="text-6xl font-light tracking-tight">14 days</span>
          <p className="mt-10 text-sm text-ink/70">
            Try everything on the Pro plan, free. No card, no setup call. Your data stays yours.
          </p>
        </div>
      </section>

      {/* pricing */}
      <section id="pricing" className="px-2 py-16 sm:px-6">
        <h2 className="text-3xl font-light tracking-tight sm:text-4xl">
          Simple <span className="font-semibold">pricing</span>
        </h2>
        <p className="mb-10 mt-2 text-muted">Every new clinic starts with a 14-day free trial of Pro.</p>
        <Pricing />
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-2 py-8 text-sm text-muted sm:px-6">
        <Logo />
        <span>© {new Date().getFullYear()} DentFlow</span>
      </footer>
    </main>
  );
}

/** Original illustration: a crown on its abutment, drawn with SVG gradients. */
function ToothArt() {
  return (
    <div aria-hidden className="relative mx-auto h-72 w-full max-w-sm sm:h-[26rem]">
      <svg viewBox="0 0 240 360" className="absolute inset-0 size-full drop-shadow-[0_30px_40px_rgba(32,73,172,0.25)]">
        <defs>
          <linearGradient id="crown" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.6" stopColor="#e6eefb" />
            <stop offset="1" stopColor="#b9cbe8" />
          </linearGradient>
          <linearGradient id="metal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#7d8794" />
            <stop offset="0.35" stopColor="#e9edf2" />
            <stop offset="0.7" stopColor="#9aa4b1" />
            <stop offset="1" stopColor="#5d6672" />
          </linearGradient>
        </defs>
        <path
          d="M40 90c-6-34 18-62 52-62 14 0 20 6 28 6s14-6 28-6c34 0 58 28 52 62-3 18-12 26-14 48-2 20-6 44-18 44-14 0-12-30-24-30s-10 30-24 30c-12 0-16-24-18-44-2-22-11-30-14-48Z"
          fill="url(#crown)"
        />
        <path d="M70 66c14-16 38-14 50-6" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.9" />
        <rect x="88" y="190" width="64" height="22" rx="6" fill="url(#metal)" />
        <rect x="96" y="212" width="48" height="26" rx="4" fill="url(#metal)" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={84 + (i % 2) * 2} y={242 + i * 20} width={72 - (i % 2) * 4} height="12" rx="6" fill="url(#metal)" />
        ))}
      </svg>
      <div className="absolute -left-2 top-16 rounded-xl bg-white/90 px-3 py-2 text-xs shadow-lg sm:-left-8">
        <p className="font-semibold">Tooth 14</p>
        <p className="text-muted">Treatment needed</p>
      </div>
      <div className="absolute -right-2 bottom-24 rounded-xl bg-white/90 px-3 py-2 text-xs shadow-lg sm:-right-8">
        <p className="font-semibold">Stage 2 of 4</p>
        <div className="mt-1.5 h-1.5 w-24 overflow-hidden rounded-full bg-soft">
          <div className="h-full w-1/2 rounded-full bg-brand" />
        </div>
      </div>
    </div>
  );
}
