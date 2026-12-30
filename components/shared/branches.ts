import { useMemo, useState } from 'react';

/** One line of a tree, once everything that is closed has been left out. */
export interface Line<T> { id: string; item: T; level: number; pos: number; of: number; parent: string | null; /** Left out for one that holds nothing. */ open?: boolean }
/** Writes a tree as lines, from the top down. */
export function linesOf<T>(items: T[], idOf: (x: T, parent: string | null) => string, inside: (x: T) => T[] | null | undefined, isOpen: (id: string) => boolean): Line<T>[] {
  const out: Line<T>[] = [];
  const add = (list: T[], level: number, parent: string | null) => list.forEach((item, i) => {
    const id = idOf(item, parent);
    const under = inside(item);
    const open = under === undefined ? undefined : isOpen(id);
    out.push({ id, item, level, pos: i + 1, of: list.length, parent, ...(open === undefined ? {} : { open }) });
    if (open && under) add(under, level + 1, id);
  });
  add(items, 0, null);
  return out;
}
/** Which parts are open. What people open or close themselves wins over how it starts. */
export function useOpen(starts: (id: string) => boolean) {
  const [own, setOwn] = useState<Record<string, boolean>>({});
  return useMemo(() => ({ isOpen: (id: string) => own[id] ?? starts(id), set: (id: string, open: boolean) => setOwn((was) => ({ ...was, [id]: open })) }), [own, starts]);
}
