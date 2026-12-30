/** The curve of a motion token, as a function from 0 to 1. */
export function curveOf([a, b, c, d]: readonly [number, number, number, number]): (x: number) => number {
  const at = (p: number, q: number, t: number) => 3 * (1 - t) ** 2 * t * p + 3 * (1 - t) * t ** 2 * q + t ** 3;
  return (x) => {
    if (x <= 0 || x >= 1) return Math.min(1, Math.max(0, x));
    let low = 0, high = 1;
    for (let i = 0; i < 24; i++) { const mid = (low + high) / 2; if (at(a, c, mid) < x) low = mid; else high = mid; }
    return at(b, d, (low + high) / 2);
  };
}
