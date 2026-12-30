import { addDays, allowed, full } from '../date-picker/dates';
import type { DateRangePickerProps } from './date-range-picker.props';

type Range = DateRangePickerProps['value'];

/** The day before the first one after start that cannot be stayed on. A range may not jump over it. */
export function reach(start: string, max?: string, unavailable?: (day: string) => boolean): string | undefined {
  if (!unavailable) return max;
  for (let day = addDays(start, 1), n = 0; n < 750; day = addDays(day, 1), n++) {
    if (max && day > max) return max;
    if (unavailable(day)) return addDays(day, -1);
  }
  return max;
}

/** What pressing a day does. A second day that is earlier becomes the new first one. */
export function pressed(day: string, value: Range, half: 0 | 1): { value: Range; half: 0 | 1 } {
  if (half === 0 || !value.start || day < value.start) return { value: { start: day, end: half === 0 && value.end && value.end > day ? value.end : null }, half: 1 };
  return { value: { start: value.start, end: day }, half: 0 };
}

/** The same range the right way round, and never across a day that is taken. */
export function tidy(value: Range, min?: string, max?: string, unavailable?: (day: string) => boolean): Range {
  let { start, end } = value;
  if (start && end && end < start) [start, end] = [end, start];
  if (start && end) { const last = reach(start, max, unavailable); if (last && end > last) end = null; }
  if (end && !allowed(end, min, max, unavailable)) end = null;
  return { start, end };
}

export const partOf = (day: string, { start, end }: Range) => (day === start && day === end ? 'first and last day' : day === start ? 'first day' : day === end ? 'last day' : start && end && day > start && day < end ? 'in between' : '');
export const said = ({ start, end }: Range, locale: string) => (start && end ? `${full(start, locale)} to ${full(end, locale)}` : '');
