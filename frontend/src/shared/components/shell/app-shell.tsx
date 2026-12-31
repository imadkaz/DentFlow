'use client';

import clsx from 'clsx';
import { CalendarDays, LayoutDashboard, LogOut, Menu, Search, Settings, Stethoscope, Users, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/features/auth/presentation/auth-provider';
import { Logo } from '../logo';
import { SubscriptionBanner } from './subscription-banner';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/patients', label: 'Patients', icon: Users },
  { href: '/appointments', label: 'Appointments', icon: CalendarDays },
  { href: '/doctors', label: 'Doctors', icon: Stethoscope },
  { href: '/settings', label: 'Settings', icon: Settings },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr]">
      {/* mobile top bar */}
      <div className="flex items-center justify-between border-b border-line bg-surface px-4 py-3 lg:hidden">
        <Logo href="/dashboard" />
        <button type="button" aria-label="Open menu" onClick={() => setOpen(true)} className="rounded-lg p-2 hover:bg-soft">
          <Menu className="size-5" />
        </button>
      </div>

      {open && <div className="fixed inset-0 z-30 bg-ink/40 lg:hidden" onClick={() => setOpen(false)} aria-hidden />}
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-surface p-4 transition-transform lg:static lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="mb-6 flex items-center justify-between px-2">
          <Logo href="/dashboard" />
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="rounded-lg p-1 lg:hidden">
            <X className="size-5" />
          </button>
        </div>
        <nav aria-label="Main" className="flex-1 space-y-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={clsx(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  active ? 'bg-brand text-white shadow-sm' : 'text-muted hover:bg-soft hover:text-ink',
                )}
              >
                <Icon className="size-[18px]" aria-hidden />
                {label}
              </Link>
            );
          })}
        </nav>
        <AccountBlock />
      </aside>

      <div className="min-w-0">
        <SubscriptionBanner />
        <Topbar />
        <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}

function Topbar() {
  const router = useRouter();
  const { me } = useAuth();
  return (
    <header className="hidden items-center justify-between gap-4 border-b border-line bg-surface/80 px-8 py-3 backdrop-blur lg:flex">
      <form
        role="search"
        className="relative w-full max-w-md"
        onSubmit={(e) => {
          e.preventDefault();
          const q = String(new FormData(e.currentTarget).get('q') ?? '').trim();
          router.push(q ? `/patients?q=${encodeURIComponent(q)}` : '/patients');
        }}
      >
        <label className="sr-only" htmlFor="global-search">
          Search patients
        </label>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
        <input
          id="global-search"
          name="q"
          type="search"
          placeholder="Search patients…"
          className="h-10 w-full rounded-full border border-line bg-paper pl-10 pr-4 text-sm placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
      </form>
      <p className="text-sm text-muted">
        {me?.user.firstName} {me?.user.lastName}
      </p>
    </header>
  );
}

function AccountBlock() {
  const { me, role, clinicName, switchClinic, logout } = useAuth();
  const router = useRouter();
  if (!me) return null;
  const multiple = me.memberships.length > 1;

  return (
    <div className="mt-4 space-y-3 border-t border-line pt-4">
      {multiple ? (
        <label className="block text-xs text-muted">
          Clinic
          <select
            value={me.current.clinicId}
            onChange={(e) => switchClinic(e.target.value)}
            className="mt-1 w-full rounded-lg border border-line bg-surface px-2 py-1.5 text-sm text-ink"
          >
            {me.memberships.map((m) => (
              <option key={m.clinicId} value={m.clinicId}>
                {m.clinicName}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p className="truncate px-1 text-sm font-medium">{clinicName}</p>
      )}
      <div className="flex items-center gap-3 px-1">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white" aria-hidden>
          {me.user.firstName[0]}
          {me.user.lastName[0]}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">
            {me.user.firstName} {me.user.lastName}
          </p>
          <p className="text-xs capitalize text-muted">{role}</p>
        </div>
        <button
          type="button"
          aria-label="Log out"
          className="rounded-lg p-2 text-muted hover:bg-soft hover:text-ink"
          onClick={async () => {
            await logout();
            router.replace('/login');
          }}
        >
          <LogOut className="size-4" />
        </button>
      </div>
    </div>
  );
}
