export interface PhotoGridProps {
  label: string;
  pictures: { id: string; src: string; alt: string; width: number; height: number; caption?: string }[];
  most?: number;
  opens?: boolean;
  chosen?: string[];
  onChoose?: (ids: string[]) => void;
}
/** About how high a row is. */
export const tallAt = (wide: number) => (wide < 480 ? 140 : 220);
/** Everything from the first to the last a finger went over, added or taken away as the first one was. */
export function sweep(ids: string[], was: string[], from: number, to: number): string[] {
  const over = ids.slice(Math.min(from, to), Math.max(from, to) + 1);
  const adding = !was.includes(ids[from]!);
  return ids.filter((id) => (over.includes(id) ? adding : was.includes(id)));
}
