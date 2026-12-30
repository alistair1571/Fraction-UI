import type { How } from './rules';

export type FilterValue = { search: string; on: Record<string, string[]>; how?: Record<string, How>; sort?: string };
export interface FilterToolbarProps {
  label: string;
  value: { search: string; on: Record<string, string[]>; how?: Record<string, How>; sort?: string };
  onChange: (value: { search: string; on: Record<string, string[]>; how?: Record<string, How>; sort?: string }) => void;
  filters?: { id: string; label: string; one?: boolean; takes?: 'choice' | 'date' | 'amount'; how?: How[]; options?: { value: string; label: string; count?: number }[] }[];
  sorts?: { value: string; label: string }[];
  searchFor?: string;
  results?: string;
  views?: { id: string; label: string; value: { search: string; on: Record<string, string[]>; how?: Record<string, How>; sort?: string }; shared?: boolean }[];
  view?: string;
  onView?: (id: string) => void;
  onKeep?: (value: { search: string; on: Record<string, string[]>; how?: Record<string, How>; sort?: string }, as: { id: string } | { label: string }) => Promise<true | string>;
}
type Filter = NonNullable<FilterToolbarProps['filters']>[number];
/** Typing waits this long before the list is asked for. */
export const pause = 250;
/** One choice put on, or taken off. A filter that takes one swaps it. */
export function toggled(value: FilterValue, filter: Filter, option: string): FilterValue {
  const on = value.on[filter.id] ?? [];
  const next = on.includes(option) ? on.filter((x) => x !== option) : filter.one ? [option] : [...on, option];
  return { ...value, on: { ...value.on, [filter.id]: next } };
}
/** Everything that is on, in the order of the filters. */
export const chosen = (value: FilterValue, filters: Filter[]) => filters.flatMap((f) => (value.on[f.id] ?? []).flatMap((v) => { const o = f.options?.find((x) => x.value === v); return o ? [{ key: `${f.id}:${v}`, filter: f, value: v, label: o.label }] : []; }));
export const cleared = ({ how: _how, ...value }: FilterValue): FilterValue => ({ ...value, on: {} });
export const sortOf = (value: FilterValue, sorts: { value: string; label: string }[]) => sorts.find((s) => s.value === value.sort) ?? sorts[0];
/** The figure in the results, so it can roll. */
export const figure = (results: string) => Number(results.replace(/[^\d]/g, '')) || 0;
