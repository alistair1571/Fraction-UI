import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { addDays, addMonths, allowed, full, makeDay, parse, short, today, weekdays, weeksOf } from '../components/date-picker/dates';

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 2, 3, 23, 30)); });
afterEach(() => vi.useRealTimers());

describe('reading a date', () => {
  it.each([
    ['4 3 26', '2026-03-04'], ['4/3/2026', '2026-03-04'], ['04.03.2026', '2026-03-04'], ['4-3-26', '2026-03-04'], ['2026-03-04', '2026-03-04'], ['4 March', '2026-03-04'], ['4 mar 2026', '2026-03-04'],
    ['March 4, 2026', '2026-03-04'], ['4th March 2026', '2026-03-04'], ['Wednesday 4 March 2026', '2026-03-04'], ['4/3', '2026-03-04'], ['4 3 88', '1988-03-04'], ['29/2/2028', '2028-02-29'], ['  4 March 2026 ', '2026-03-04'],
  ])('%s', (written, day) => expect(parse(written, 'en-GB')).toBe(day));
  it.each(['', '4', '4 3 2', '4 3 202', '31/2/2026', '29/2/2026', '13/13/2026', '0/3/2026', 'soon', '4 ju 2026', '4 ma 2026', 'March', '4 March 5 6', '1 2 3 4', '4 3 20266'])('not a date: "%s"', (written) => expect(parse(written, 'en-GB')).toBeNull());
  it('follows the order of the locale', () => {
    expect(parse('4/3/2026', 'en-US')).toBe('2026-04-03');
    expect(parse('4 mars 2026', 'fr-FR')).toBe('2026-03-04');
    expect(parse('4. März 2026', 'de-DE')).toBe('2026-03-04');
    expect(parse('4 août 2026', 'fr-FR')).toBe('2026-08-04');
    expect(parse('4 jui 2026', 'fr-FR')).toBeNull();
  });
  it('chooses the year that is allowed', () => {
    expect(parse('4 January', 'en-GB', '2026-03-03')).toBe('2027-01-04');
    expect(parse('4 December', 'en-GB', undefined, '2026-03-03')).toBe('2025-12-04');
    expect(parse('4 3 30', 'en-GB')).toBe('2030-03-04');
    expect(parse('4 3 30', 'en-GB', undefined, '2026-03-03')).toBe('1930-03-04');
  });
  it('reads back everything it writes', () => {
    for (const locale of ['en-GB', 'en-US', 'fr-FR', 'de-DE', 'es-ES', 'it-IT', 'nl-NL', 'pt-PT', 'sv-SE', 'pl-PL'])
      for (let m = 1; m <= 12; m++) { const day = makeDay(2027, m, 9)!; expect([locale, parse(short(day, locale), locale)]).toEqual([locale, day]); }
  });
});

describe('days', () => {
  it('uses the date where the person is', () => expect(today()).toBe('2026-03-03'));
  it('steps across months, years and clock changes', () => {
    expect([addDays('2026-03-28', 2), addDays('2026-12-31', 1), addDays('2026-03-01', -1)]).toEqual(['2026-03-30', '2027-01-01', '2026-02-28']);
    expect([addMonths('2026-01-31', 1), addMonths('2028-01-31', 1), addMonths('2026-01-15', -1), addMonths('2026-03-31', 12)]).toEqual(['2026-02-28', '2028-02-29', '2025-12-15', '2027-03-31']);
  });
  it('lays out a month from the right weekday', () => {
    const uk = weeksOf('2026-03-10', 'en-GB');
    expect([uk.length, uk[0]!.indexOf('2026-03-01'), uk[1]![0]]).toEqual([6, 6, '2026-03-02']);
    expect(weeksOf('2026-03-10', 'en-US')[0]![0]).toBe('2026-03-01');
    expect([weekdays('en-GB')[0]!.long, weekdays('en-US')[0]!.long]).toEqual(['Monday', 'Sunday']);
    expect(weeksOf('2026-12-05', 'en-GB').flat().filter(Boolean).length).toBe(31);
  });
  it('knows which days can be chosen', () => {
    expect([allowed('2026-03-02', '2026-03-03'), allowed('2026-03-03', '2026-03-03'), allowed('2026-03-05', undefined, '2026-03-04'), allowed('2026-03-05', undefined, undefined, () => true)]).toEqual([false, true, false, false]);
    expect(full('2026-03-05', 'en-GB')).toBe('Thursday 5 March 2026');
  });
});
