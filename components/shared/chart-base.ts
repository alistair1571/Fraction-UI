// The maths every chart shares, with nothing drawn. Both platforms use it, so they always agree.

/** What every chart takes. */
export interface ChartProps { label: string; summary: string; show?: (value: number) => string; loading?: boolean; empty?: string }
export interface Target { name: string; value: number }
export interface Part { name: string; value: number; colour?: 1 | 2 | 3 | 4 | 5 }
/** The place of a colour in the order. 0 is the grey for everything else. */
export type Hue = 0 | 1 | 2 | 3 | 4 | 5;

export const plain = (n: number) => n.toLocaleString('en-GB', { maximumFractionDigits: 2 });
export const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n));
export const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
export const nothing = 'No figures yet';
export const notKnown = 'Not known';
/** 7%, and 0.4% where rounding would say there is nothing. */
export function share(value: number, total: number): string {
  const p = total ? (value / total) * 100 : 0;
  if (p > 0 && p < 1) return `${p < 0.1 ? 'Under 0.1' : p.toFixed(1)}%`;
  return `${p > 99 && p < 100 ? 99 : Math.round(p)}%`;
}

export interface Scale { low: number; high: number; ticks: number[] }
/** A scale in round numbers, with four or five steps. */
export function scaleFor(values: number[], fromZero: boolean): Scale {
  let low = values.length ? Math.min(...values) : 0, high = values.length ? Math.max(...values) : 1;
  if (fromZero) { low = Math.min(0, low); high = Math.max(0, high); }
  if (low === high) { if (high > 0) low = 0; else if (low < 0) high = 0; else high = 1; }
  const step = (from: number) => { const raw = (high - from) / 5; const ten = 10 ** Math.floor(Math.log10(raw)); return [1, 2, 2.5, 5, 10].find((x) => x * ten >= raw * 0.999)! * ten; };
  let by = step(low);
  // Close to zero already, so it may as well start there.
  if (low > 0 && low < (high - low) * 0.75) { low = 0; by = step(0); }
  const first = Math.floor(low / by + 1e-9), last = Math.ceil(high / by - 1e-9);
  const ticks = Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * by).toPrecision(12)));
  return { low: ticks[0]!, high: ticks.at(-1)!, ticks };
}
/** About how wide words are, at this size of type. Close enough to leave room for them. */
export const wideAs = (words: string, size: number) => words.length * size * 0.56;
/** A name, cut to the room there is. */
export const fit = (words: string, room: number, size: number) => { const most = Math.floor(room / (size * 0.56)); return words.length <= most ? words : most < 3 ? '' : `${words.slice(0, most - 1).trimEnd()}…`; };
/** Moves labels apart that would lie on top of each other, and keeps them in order. */
export function apart(at: number[], gap: number, low: number, high: number): number[] {
  const order = at.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  order.forEach((o, k) => { o.y = Math.max(o.y, k ? order[k - 1]!.y + gap : low); });
  for (let k = order.length - 1; k >= 0; k--) order[k]!.y = Math.min(order[k]!.y, k === order.length - 1 ? high : order[k + 1]!.y - gap);
  const out = [...at];
  for (const o of order) out[o.i] = o.y;
  return out;
}

/** January becomes Jan, and Friday 4 June becomes 4 Jun. Anything else is left as it is. */
export function shorten(words: string[]): string[] {
  const month = /\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/;
  const day = /\b(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day\b,? ?/;
  return words.map((w) => (month.test(w) ? w.replace(day, '').replace(month, (m) => m.slice(0, 3)) : w.replace(/^(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day$/, (d) => d.slice(0, 3))));
}

/** Colours that were asked for stay. The rest take what is left, in order. */
export function huesFor(parts: { colour?: Hue }[]): Hue[] {
  const taken = new Set(parts.map((p) => p.colour).filter((c) => c !== undefined));
  const free = ([1, 2, 3, 4, 5] as Hue[]).filter((n) => !taken.has(n));
  return parts.map((p) => p.colour ?? free.shift() ?? 0);
}

const near = (n: number) => Number(n.toFixed(1));
/** A line through some points. A point that is not known leaves a gap, and one with a gap on both sides is a dot. */
export function pathOf(points: ({ x: number; y: number } | null)[]): string {
  let d = '', pen = false;
  points.forEach((p, i) => {
    if (!p) { pen = false; return; }
    d += `${pen ? 'L' : 'M'}${near(p.x)} ${near(p.y)}`;
    if (!pen && !points[i + 1]) d += 'h0.01';
    pen = true;
  });
  return d;
}
/** A bar from its base to its far end, which alone is round. Below zero it hangs. */
export function barPath(x: number, wide: number, base: number, end: number, round: number): string {
  const way = end <= base ? 1 : -1;
  const r = Math.min(round, wide / 2, Math.abs(end - base));
  const e = near(end), l = near(x), w = near(wide), n = (v: number) => near(v);
  return `M${l} ${n(base)}V${n(end + way * r)}Q${l} ${e} ${n(x + r)} ${e}H${n(x + wide - r)}Q${n(l + w)} ${e} ${n(l + w)} ${n(end + way * r)}V${n(base)}Z`;
}
/** Part of a ring, clockwise from the top. from and to are shares of a whole turn. */
export function arcPath(middle: number, r: number, from: number, to: number): string {
  // A whole ring starts and ends in one place, which an arc cannot, so it is drawn as two halves.
  if (to - from > 0.999) return `${arcPath(middle, r, from, from + 0.5)}${arcPath(middle, r, from + 0.5, from + 0.998).replace(/^M[^A]+/, '')}Z`;
  const end = to;
  const at = (p: number) => { const a = (p - 0.25) * 2 * Math.PI; return `${(middle + r * Math.cos(a)).toFixed(2)} ${(middle + r * Math.sin(a)).toFixed(2)}`; };
  return `M${at(from)}A${r} ${r} 0 ${end - from > 0.5 ? 1 : 0} 1 ${at(end)}`;
}
