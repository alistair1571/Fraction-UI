import { useRef, useState } from 'react';
import { linesOf, useOpen } from '../shared/branches';
import { nextSort, read, refused, sorted, textIn, wayOf, type Cell, type Column, type Row, type TableProps } from './table.props';

const shut = () => false;
const key = (id: string, column: string) => `${column} ${id}`;

/** All that a table knows, for both platforms: its order, what is open, what is chosen and what is being changed. */
export function useTable(p: TableProps) {
  const { rows, format, onSort, onSelect, onEdit, selected = [] } = p;
  const [own, setOwn] = useState(p.sort);
  const [waiting, setWaiting] = useState(false);
  const [said, setSaid] = useState('');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [problems, setProblems] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState<string>();
  const { isOpen, set } = useOpen(shut);
  const sort = onSort ? p.sort : own;
  const nested = rows.some((r) => r.rows);

  // While prices are being put in, the row someone is on must not run away from them. The order is made again when it is asked for.
  const order = useRef<{ key: string; ids: string[] }>(undefined);
  let list = onSort ? rows : sorted(rows, sort);
  if (onEdit && !onSort) {
    const now = `${sort?.by} ${sort?.down} ${rows.map((r) => r.id).sort().join(' ')}`;
    if (order.current?.key !== now) order.current = { key: now, ids: list.map((r) => r.id) };
    const at = new Map(rows.map((r) => [r.id, r]));
    list = order.current.ids.map((x) => at.get(x)!);
  }
  const lines = linesOf(list, (r) => r.id, (r) => r.rows, isOpen);

  const press = (c: Column) => {
    const next = nextSort(c, sort);
    setSaid(`Sorted by ${c.label}, ${wayOf(c.kind, next.down).toLowerCase()}`);
    order.current = undefined;
    if (!onSort) { setOwn(next); return; }
    const done = onSort(next);
    if (done instanceof Promise) { setWaiting(true); void done.catch(() => {}).finally(() => setWaiting(false)); }
  };
  const last = useRef<string>(undefined);
  /** far takes everything between this one and the last one pressed. */
  const choose = (id: string, far = false) => {
    if (!onSelect) return;
    const on = !selected.includes(id);
    const ids = list.map((r) => r.id);
    const [a, b] = [ids.indexOf(last.current ?? id), ids.indexOf(id)];
    const these = far && a >= 0 ? ids.slice(Math.min(a, b), Math.max(a, b) + 1) : [id];
    last.current = id;
    onSelect(on ? [...new Set([...selected, ...these])] : selected.filter((x) => !these.includes(x)));
  };
  const count = rows.filter((r) => selected.includes(r.id)).length;
  const all = count > 0 && count === rows.length;

  const drop = <T,>(from: Record<string, T>, k: string) => { const { [k]: _, ...rest } = from; return rest; };
  const save = async (row: Row, c: Column, text: string): Promise<true | string> => {
    const k = key(row.id, c.id);
    const was = row.cells[c.id];
    setProblems((x) => drop(x, k));
    const got = read(text, c.kind, 'en-GB');
    if ('problem' in got) { setProblems((x) => ({ ...x, [k]: got.problem })); return got.problem; }
    if (got.value === String(was ?? '')) return true;
    setDrafts((x) => ({ ...x, [k]: got.value }));
    let answer: true | string;
    try { answer = await onEdit!(row.id, c.id, got.value); } catch { answer = refused; }
    setDrafts((x) => (x[k] === got.value ? drop(x, k) : x));
    if (answer === true) { setSaved(k); setSaid(`${c.label} saved`); } else { const why = answer; setProblems((x) => ({ ...x, [k]: why })); }
    return answer;
  };
  /** What a cell holds now, with a change that is still being saved. */
  const cellOf = (row: Row, c: Column): Cell | undefined => { const d = drafts[key(row.id, c.id)]; return d === undefined ? row.cells[c.id] : c.kind === 'number' && d ? Number(d) : d; };
  return {
    sort, list, lines, nested, waiting, said, isOpen, set, press, choose, count, all, save, cellOf,
    chooseAll: () => onSelect?.(count ? [] : rows.map((r) => r.id)), clear: () => onSelect?.([]),
    chosen: new Set(selected),
    text: (row: Row, c: Column) => textIn(cellOf(row, c), format?.[c.id]),
    saving: (row: Row, c: Column) => key(row.id, c.id) in drafts, problem: (row: Row, c: Column) => problems[key(row.id, c.id)], saved: (row: Row, c: Column) => saved === key(row.id, c.id),
    /** Runs an action on what is chosen, and lets go of them if it worked. */
    run: async (a: NonNullable<TableProps['actions']>[number]) => { const ok = await a.onPress(rows.filter((r) => selected.includes(r.id)).map((r) => r.id)); if (ok !== false) onSelect?.([]); return ok !== false; },
    can: (c: Column) => !!onEdit && !!c.edit,
  };
}
export type It = ReturnType<typeof useTable>;
