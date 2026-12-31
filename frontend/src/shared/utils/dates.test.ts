import { describe, expect, it } from 'vitest';
import { addDays, eachDay, startOfWeek } from './dates';

describe('dates', () => {
  it('adds days across month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2031-03-01', -1)).toBe('2031-02-28');
  });
  it('weeks start on Monday', () => {
    expect(startOfWeek('2031-01-05')).toBe('2030-12-30'); // Sunday -> previous Monday
    expect(startOfWeek('2031-01-06')).toBe('2031-01-06'); // Monday stays
    expect(startOfWeek('2031-01-09')).toBe('2031-01-06');
  });
  it('lists consecutive days', () => expect(eachDay('2031-01-30', 3)).toEqual(['2031-01-30', '2031-01-31', '2031-02-01']));
});
