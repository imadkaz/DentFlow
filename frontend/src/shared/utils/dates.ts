/** Pure `YYYY-MM-DD` calendar math (UTC) so there is never a timezone surprise. */
const MS_DAY = 86_400_000;

const toMs = (ymd: string) => Date.parse(`${ymd}T00:00:00Z`);
const fromMs = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export function addDays(ymd: string, days: number): string {
  return fromMs(toMs(ymd) + days * MS_DAY);
}

/** Monday of the week that contains `ymd`. */
export function startOfWeek(ymd: string): string {
  const dow = new Date(toMs(ymd)).getUTCDay(); // 0 = Sunday
  return addDays(ymd, -((dow + 6) % 7));
}

export function eachDay(from: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => addDays(from, i));
}

const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'UTC' });
const dayMonth = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

export const weekdayLabel = (ymd: string) => weekday.format(new Date(toMs(ymd)));
export const dayMonthLabel = (ymd: string) => dayMonth.format(new Date(toMs(ymd)));
