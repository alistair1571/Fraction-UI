import type { IconName } from '../icon/icons';

type Draw = (part: number) => string[];
const n = (x: number) => +x.toFixed(2);
/** A straight line by its middle, its length and its slope. */
const bar = (x: number, y: number, long: number, turn: number) => { const a = (turn * Math.PI) / 180, dx = (Math.cos(a) * long) / 2, dy = (Math.sin(a) * long) / 2; return `M${n(x - dx)} ${n(y - dy)}L${n(x + dx)} ${n(y + dy)}`; };
const path = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${n(x)} ${n(y)}`).join('');
const between = (a: [number, number][], b: [number, number][], p: number) => a.map(([x, y], i): [number, number] => [x + (b[i]![0] - x) * p, y + (b[i]![1] - y) * p]);

/** Icons that keep their lines when one becomes the other. part goes from 0, the first, to 1. A bounce takes it a little past. */
const pairs: [IconName, IconName, Draw][] = [
  ['menu', 'close', (p) => [bar(12, 5 + 7 * p, 16 + p, 45 * p), bar(12, 12, 16 * Math.max(0, 1 - p), 0), bar(12, 19 - 7 * p, 16 + p, -45 * p)]],
  ['add', 'remove', (p) => [bar(12, 12, 14, 0), bar(12, 12, 14, 90 - 90 * p)]],
  // The triangle parts down the middle, and each half becomes a bar.
  ['play', 'pause', (p) => [
    path(between([[12.5, 7.5], [5, 3], [5, 21], [12.5, 16.5]], [[10, 3], [5, 3], [5, 21], [10, 21]], p)),
    path(between([[12.5, 7.5], [20, 12], [20, 12], [12.5, 16.5]], [[14, 3], [19, 3], [19, 21], [14, 21]], p)),
    bar(12.5 - 2.5 * p, 12, 18 * Math.max(0, p), 90), bar(12.5 + 1.5 * p, 12, 18 * Math.max(0, p), 90),
  ]],
  // The shackle lifts and turns as its end comes out of the body.
  ['lock', 'unlock', (p) => {
    const a = (11.5 * p * Math.PI) / 180, up = 7 - Math.max(0, 6 * p * (1 - p)), leg = Math.max(0, 4 * (1 - p));
    const x = 12 + 5 * Math.cos(a), y = up - 5 * Math.sin(a);
    return [`M7 11V${n(up)}A5 5 0 0 1 ${n(x)} ${n(y)}${leg > 0.05 ? `V${n(y + leg)}` : ''}`, 'M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z'];
  }],
];
/** How to draw the way from one icon to another, if they share their lines. */
export function turnOf(from: IconName, to: IconName): Draw | undefined {
  for (const [a, b, draw] of pairs) {
    if (a === from && b === to) return draw;
    if (b === from && a === to) return (p) => draw(1 - p);
  }
  return undefined;
}
