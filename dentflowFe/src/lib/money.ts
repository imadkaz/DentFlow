import type { CurrencyCode } from "@/types";

const LOCALE_BY_CURRENCY: Record<CurrencyCode, string> = {
  USD: "en-US",
  EUR: "de-DE",
  ILS: "he-IL",
  GBP: "en-GB",
};

/** Format a decimal money string (e.g. "1234.50") for display. */
export function formatMoney(amount: string, currency: CurrencyCode = "USD"): string {
  const negative = amount.startsWith("-");
  const num = Number(toCents(amount)) / 100;
  const formatted = new Intl.NumberFormat(LOCALE_BY_CURRENCY[currency], {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(negative ? -num : num);
  return formatted;
}

export function addMoney(a: string, b: string): string {
  return fromCents(toCents(a) + toCents(b));
}

export function subtractMoney(a: string, b: string): string {
  return fromCents(toCents(a) - toCents(b));
}

export function compareMoney(a: string, b: string): number {
  const diff = toCents(a) - toCents(b);
  if (diff < BigInt(0)) return -1;
  if (diff > BigInt(0)) return 1;
  return 0;
}

export function toCents(amount: string): bigint {
  const [whole, frac = ""] = amount.trim().split(".");
  const negative = whole.startsWith("-");
  const w = negative ? whole.slice(1) : whole;
  const f = frac.padEnd(2, "0").slice(0, 2);
  const cents = BigInt(w || "0") * BigInt(100) + BigInt(f || "0");
  return negative ? -cents : cents;
}

export function fromCents(cents: bigint): string {
  const negative = cents < BigInt(0);
  const abs = negative ? -cents : cents;
  const whole = abs / BigInt(100);
  const frac = (abs % BigInt(100)).toString().padStart(2, "0");
  return `${negative ? "-" : ""}${whole}.${frac}`;
}