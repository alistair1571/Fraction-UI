export interface By { min?: number; max?: number; step?: number }
/** The number that is written, or nothing when it is not one yet. */
export function numberOf(text: string): number | undefined {
  const n = parseFloat(text.replace(/[−–]/g, '-').replace(/[^\d.-]/g, ''));
  return Number.isFinite(n) ? n : undefined;
}
const places = (...all: number[]) => Math.max(...all.map((x) => (String(x).split('.')[1] ?? '').length));
/** So many steps more or less, inside the limits. An empty field starts from 0, or from its limit. */
export function stepped(text: string, steps: number, { min = -Infinity, max = Infinity, step = 1 }: By): string {
  const was = numberOf(text) ?? 0;
  return Math.min(max, Math.max(min, was + steps * step)).toFixed(places(was, step));
}
/** What was typed, or the limit it went past. */
export function within(text: string, { min = -Infinity, max = Infinity }: By): string {
  const n = numberOf(text);
  return n === undefined || (n >= min && n <= max) ? text : String(Math.min(max, Math.max(min, n)));
}
/** How far a hand goes for one step. */
export const perStep = 4;
