/** Date-only values arrive as ISO strings at UTC midnight. Never `new Date()` them for display. */
export function dateOnly(iso: string | null | undefined): string {
  return iso ? iso.slice(0, 10) : '';
}

/** `1970-01-01T10:30:00.000Z` -> `10:30` */
export function timeOnly(iso: string | null | undefined): string {
  return iso ? iso.slice(11, 16) : '';
}

/** Builds the ISO the backend expects for a time-of-day field. */
export function toTimeIso(date: string, time: string): string {
  return `${date}T${time}:00.000Z`;
}

const dateFmt = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** `2031-01-05` (or full ISO) -> `05 Jan 2031`, without timezone drift. */
export function formatDate(value: string | null | undefined): string {
  const d = dateOnly(value);
  if (!d) return '—';
  return dateFmt.format(new Date(`${d}T00:00:00Z`));
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Beirut',
  }).format(new Date(iso));
}

/** Today as `YYYY-MM-DD` in the clinic's business timezone (Beirut). */
export function todayInBeirut(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Beirut',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  return parts; // en-CA is YYYY-MM-DD
}

/** Cents -> "$50.00". Integer cents are the only money we do arithmetic on. */
export function formatCents(cents: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(cents / 100);
}

/** Treatment plans still use decimal currency units (backend inconsistency, see the API guide). */
export function formatAmount(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
}

/** "50", "50.5" -> 5000, 5050. Returns null for anything that is not a positive amount. */
export function parseToCents(input: string): number | null {
  const cleaned = input.trim().replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const [whole = '0', frac = ''] = cleaned.split('.');
  const cents = Number(whole) * 100 + Number(frac.padEnd(2, '0'));
  return cents > 0 ? cents : null;
}

export function initialsOf(name: string): string {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0]!.toUpperCase());
  return (letters.join('') + 'XXX').slice(0, 3);
}
