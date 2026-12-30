/** The nearest stop to a number, inside the ends. */
export function snap(n: number, min: number, max: number, step: number): number {
  const decimals = Math.max(...[step, min].map((x) => (String(x).split('.')[1] ?? '').length));
  return Number(Math.min(max, Math.max(min, min + Math.round((n - min) / step) * step)).toFixed(decimals));
}
/** One handle of a range moves. The two may meet but not cross. */
export function moveTo(value: number | [number, number], which: 0 | 1, n: number): number | [number, number] {
  if (!Array.isArray(value)) return n;
  return which === 0 ? [Math.min(n, value[1]), value[1]] : [value[0], Math.max(n, value[0])];
}
/** The handle to move when the line is pressed at n. When both are in one place, the side that was pressed decides. */
export function nearest(value: number | [number, number], n: number): 0 | 1 {
  if (!Array.isArray(value)) return 0;
  const [a, b] = value;
  return a === b ? (n > b ? 1 : 0) : Math.abs(n - a) <= Math.abs(n - b) ? 0 : 1;
}
export const same = (a: number | [number, number], b: number | [number, number]) => String(a) === String(b);
