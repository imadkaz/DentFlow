import { describe, expect, it } from 'vitest';
import { dateOnly, formatCents, formatDate, initialsOf, parseToCents, timeOnly, todayInBeirut, toTimeIso } from './format';

describe('dates', () => {
  it('keeps the calendar day of a date-only value (no timezone drift)', () => {
    expect(dateOnly('2031-01-05T00:00:00.000Z')).toBe('2031-01-05');
    expect(formatDate('2031-01-05T00:00:00.000Z')).toBe('05 Jan 2031');
  });
  it('extracts and builds time of day', () => {
    expect(timeOnly('1970-01-01T10:30:00.000Z')).toBe('10:30');
    expect(toTimeIso('2031-01-05', '09:15')).toBe('2031-01-05T09:15:00.000Z');
  });
  it('computes "today" in Beirut, not UTC', () => {
    // 22:30 UTC on Dec 31 is already Jan 1 in Beirut (UTC+2 in winter)
    expect(todayInBeirut(new Date('2026-12-31T22:30:00Z'))).toBe('2027-01-01');
  });
  it('shows an empty value as a dash', () => expect(formatDate(null)).toBe('—'));
});

describe('money', () => {
  it('formats cents with the clinic currency', () => expect(formatCents(5050, 'USD')).toBe('$50.50'));
  it('parses user input to integer cents without float errors', () => {
    expect(parseToCents('50')).toBe(5000);
    expect(parseToCents('49.9')).toBe(4990);
    expect(parseToCents('0.07')).toBe(7);
    expect(parseToCents('12,50')).toBe(1250);
  });
  it('rejects zero, negatives, junk and 3 decimals', () => {
    for (const bad of ['0', '-5', 'abc', '1.234', '', '1e3']) expect(parseToCents(bad)).toBeNull();
  });
});

describe('initialsOf', () => {
  it('always returns 3 characters', () => {
    expect(initialsOf('Ali Haddad')).toBe('AHX');
    expect(initialsOf('Mary Jane Watson')).toBe('MJW');
    expect(initialsOf('')).toBe('XXX');
  });
});
