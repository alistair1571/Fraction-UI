/** A picture with the size of its file, so its place is kept before it is there. large is a sharper file for a whole screen. */
export interface Photo { id: string; src: string; alt: string; width: number; height: number; caption?: string; large?: string }

/** Full rows of about one height, with nothing cropped. All the ways to break them are weighed, so the last row is not left with one alone. A last row that would be far too high is only as wide as it needs. */
export function rowsOf(pictures: readonly { width: number; height: number }[], wide: number, tall: number, gap: number): { width: number; height: number }[][] {
  const shapes = pictures.map((p) => p.width / p.height || 1);
  const best: { cost: number; from: number; high: number }[] = [{ cost: 0, from: 0, high: 0 }];
  for (let to = 1; to <= shapes.length; to++) {
    let found = { cost: Infinity, from: to - 1, high: tall };
    for (let from = to - 1, sum = 0; from >= 0; from--) {
      sum += shapes[from]!;
      const high = Math.max(1, (wide - gap * (to - from - 1)) / sum);
      const cost = best[from]!.cost + Math.log(high / tall) ** 2;
      if (cost < found.cost) found = { cost, from, high };
      if (high < tall / 2) break;
    }
    best.push(found);
  }
  const out: { width: number; height: number }[][] = [];
  for (let to = shapes.length; to > 0; to = best[to]!.from) {
    const { from, high: whole } = best[to]!;
    const full = to < shapes.length || whole <= tall * 1.6;
    const high = full ? whole : tall;
    let left = wide - gap * (to - from - 1);
    out.unshift(shapes.slice(from, to).map((r, i, row) => { const width = full && i === row.length - 1 ? left : Math.min(left, Math.floor(high * r)); left -= width; return { width, height: Math.round(high) }; }));
  }
  return out;
}
