import type { IconName } from '../icon/icons';

export interface Item { id: string; label: string; icon?: IconName; count?: number; items?: Item[] | null }
export interface TreeViewProps {
  label: string;
  items: Item[];
  current?: string;
  onOpen: (id: string) => void;
  onFetch?: (id: string) => Promise<void>;
  onMove?: (id: string, into: string | null) => Promise<boolean | void>;
}
/** The folders that something is in, from the top. */
export function above(items: Item[], id: string | undefined, path: string[] = []): string[] | undefined {
  for (const x of items) {
    if (x.id === id) return path;
    const found = x.items && above(x.items, id, [...path, x.id]);
    if (found) return found;
  }
  return undefined;
}
export function find(items: Item[], id: string): Item | undefined {
  for (const x of items) { const found = x.id === id ? x : x.items ? find(x.items, id) : undefined; if (found) return found; }
  return undefined;
}
/** Where something can go: every folder except the one it is in, itself, and what is inside it. */
export function placesFor(items: Item[], id: string): { id: string | null; label: string }[] {
  const parent = above(items, id)?.at(-1) ?? null;
  const out: { id: string | null; label: string }[] = parent === null ? [] : [{ id: null, label: 'The top level' }];
  const add = (list: Item[], under: string) => { for (const x of list) if (x.items !== undefined && x.id !== id) { if (x.id !== parent) out.push({ id: x.id, label: `${under}${x.label}` }); add(x.items ?? [], `${under}${x.label} / `); } };
  add(items, '');
  return out;
}
export const iconOf = (x: Item, open: boolean): IconName => x.icon ?? (x.items === undefined ? 'file' : open ? 'opened' : 'folder');
