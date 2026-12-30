import { isValidElement, type ReactNode } from 'react';
import { parse } from '../date-picker/dates';
import type { IconName } from '../icon/icons';

type Value = string | number;
export type Cell = Value | null | { show: ReactNode; sort: Value };
export interface Row { id: string; cells: Record<string, Cell>; href?: string; onPress?: () => void; rows?: Row[] }
export interface TableProps {
  label: string;
  columns: { id: string; label: string; kind?: 'text' | 'number' | 'date'; width?: 'narrow' | 'wide'; edit?: boolean; phone?: 'title' | 'detail' | 'value' | 'valueDetail' | 'inside'; sort?: false }[];
  rows: Row[];
  format?: Record<string, (value: string | number) => string>;
  sort?: { by: string; down: boolean };
  onSort?: (sort: { by: string; down: boolean }) => void | Promise<void>;
  selected?: string[];
  onSelect?: (ids: string[]) => void;
  actions?: { label: string; icon?: IconName; tone?: 'negative'; onPress: (ids: string[]) => void | Promise<boolean | void> }[];
  onEdit?: (id: string, column: string, value: string) => Promise<true | string>;
  totals?: Record<string, string>;
  size?: 'sm' | 'md';
  loading?: boolean;
  empty?: ReactNode;
}
/** What DataTable changes in it: the bar for the chosen ones is its own, all is this page, and a long page does not slide. */
export interface Within { bare?: boolean; pickAll?: string; pickOf?: string; still?: boolean }
export type Column = TableProps['columns'][number];
export type Sort = NonNullable<TableProps['sort']>;

const isShown = (c: Cell | undefined): c is { show: ReactNode; sort: Value } => typeof c === 'object' && c !== null;
const sortOf = (c: Cell | undefined) => (isShown(c) ? c.sort : c ?? null);
/** Rows in order, and what is inside them too. What has no value comes last, either way round. */
export function sorted(rows: Row[], sort: Sort | undefined): Row[] {
  if (!sort) return rows;
  const way = sort.down ? -1 : 1;
  return rows.map((r) => (r.rows ? { ...r, rows: sorted(r.rows, sort) } : r)).sort((x, y) => {
    const a = sortOf(x.cells[sort.by]), b = sortOf(y.cells[sort.by]);
    if (a === null || b === null) return a === b ? 0 : a === null ? 1 : -1;
    return way * (typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' }));
  });
}
/** What an order is called: Largest first. */
export const wayOf = (kind: Column['kind'], down: boolean) => (kind === 'number' ? (down ? 'Largest first' : 'Smallest first') : kind === 'date' ? (down ? 'Latest first' : 'Earliest first') : down ? 'Z to A' : 'A to Z');
/** A second press turns it round. Figures start with the largest. */
export const nextSort = (c: Column, now: Sort | undefined): Sort => ({ by: c.id, down: now?.by === c.id ? !now.down : c.kind === 'number' });

/** The words in something drawn, for a place that only takes words. */
function wordsIn(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(wordsIn).filter(Boolean).join(' ');
  if (!isValidElement<{ label?: string; name?: string; children?: ReactNode }>(node)) return '';
  return node.props.label ?? node.props.name ?? wordsIn(node.props.children);
}
export function textIn(c: Cell | undefined, format?: (value: Value) => string): string {
  if (isShown(c)) return wordsIn(c.show) || String(c.sort);
  return c === null || c === undefined || c === '' ? '' : format ? format(c) : String(c);
}
export const drawnIn = (c: Cell | undefined) => (isShown(c) ? c.show : undefined);
/** The colour of a Badge, for the words that stand in for it in a row. */
export function toneIn(c: Cell | undefined): 'positive' | 'negative' | 'caution' | undefined {
  const tone = isShown(c) && isValidElement<{ tone?: string }>(c.show) ? c.show.props.tone : undefined;
  return tone === 'positive' || tone === 'negative' || tone === 'caution' ? tone : undefined;
}

/** Where each column goes in a row on a phone. What is not said is worked out: the last figure on the right, the first date or words under the title. */
export function places(columns: Column[]) {
  const said = (p: Column['phone']) => columns.find((c) => c.phone === p);
  const title = said('title') ?? columns[0]!;
  const free = columns.filter((c) => c !== title && !c.phone);
  const take = (c: Column | undefined) => { if (c && free.includes(c)) free.splice(free.indexOf(c), 1); return c; };
  const value = said('value') ?? take(free.filter((c) => c.kind === 'number').at(-1));
  const detail = said('detail') ?? take(free.find((c) => c.kind === 'date') ?? free.find((c) => c.kind !== 'number'));
  const valueDetail = said('valueDetail') ?? (value && take(free.find((c) => c.kind !== 'number')));
  return { title, value, detail, valueDetail, inside: columns.filter((c) => ![title, value, detail, valueDetail].includes(c)) };
}

/** What is in the field when a change starts. */
export const rawIn = (c: Cell | undefined) => { const v = sortOf(c); return v === null ? '' : String(v); };
/** Figures and dates the way people type them, tidied. Or what is wrong. */
export function read(text: string, kind: Column['kind'], locale: string): { value: string } | { problem: string } {
  const s = text.trim();
  if (!s || !kind || kind === 'text') return { value: s };
  if (kind === 'date') { const day = parse(s, locale); return day ? { value: day } : { problem: 'Write a date, such as 4 March.' }; }
  // 1,50 is one and a half in much of Europe. 1,500 is not.
  const plain = (/^[^.]*,\d{1,2}$/.test(s) ? s.replace(/,(?=\d{1,2}$)/, '.') : s).replace(/[,\s\p{Sc}]/gu, '');
  return /^-?(\d+\.?\d*|\.\d+)$/.test(plain) ? { value: plain } : { problem: 'Write a number.' };
}
export const refused = 'That was not saved. Try again.';

/** Total paid, but never Total total. */
export const totalOf = (c: Column) => (/^total/i.test(c.label) ? c.label : `Total ${c.label.toLowerCase()}`);
