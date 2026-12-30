import { addDays, allowed } from '../date-picker/dates';

/** Whether a month, YYYY-MM, has a day that can be chosen. */
export function anyFree(month: string, min?: string, max?: string, unavailable?: (day: string) => boolean): boolean {
  for (let day = `${month}-01`; day.startsWith(month); day = addDays(day, 1)) if (allowed(day, min, max, unavailable)) return true;
  return false;
}
