/** The columns over the line: how high each is, as a share of the highest, and whether it is inside what was chosen. low and high are from 0 to 100. */
export function columnsOf(spread: number[], low: number, high: number): { high: number; on: boolean }[] {
  const most = Math.max(...spread, 1);
  return spread.map((n, i) => { const middle = ((i + 0.5) / spread.length) * 100; return { high: Math.max(0, n) / most, on: middle >= low && middle <= high }; });
}
