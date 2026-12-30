import type { FilterToolbarProps, FilterValue } from './filter-toolbar.props';

type Filter = NonNullable<FilterToolbarProps['filters']>[number];
export type How = 'is' | 'isNot' | 'before' | 'after' | 'more' | 'less';
export const wayWords: Record<How, string> = { is: 'is', isNot: 'is not', before: 'before', after: 'after', more: 'more than', less: 'less than' };
/** The few ways that make sense for it. */
export const waysOf = (f: Filter): How[] => (f.how?.length ? f.how : f.takes === 'date' ? ['before', 'after'] : f.takes === 'amount' ? ['more', 'less'] : ['is']);
export const howOf = (value: FilterValue, f: Filter): How => { const how = value.how?.[f.id]; return how && waysOf(f).includes(how) ? how : waysOf(f)[0]!; };
/** Filters read as sentences when one of them says how, or when there are too many for a row of buttons. */
export const inSentences = (filters: Filter[]) => filters.length > 4 || filters.some((f) => f.how || f.takes);
/** Only choices can have several answers. */
export const takesOne = (f: Filter) => !!f.one || (!!f.takes && f.takes !== 'choice');
/** 2026-04-01 becomes 1 April. */
export const dayWords = (iso: string, now = new Date()) => { const d = new Date(`${iso}T12:00`); return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', ...(d.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }) }); };
const one = (f: Filter, v: string) => f.options?.find((o) => o.value === v)?.label ?? (f.takes === 'date' ? dayWords(v) : f.takes === 'amount' && v.trim() && Number.isFinite(Number(v)) ? Number(v).toLocaleString('en-GB') : v);
/** Late or Sent. */
export const answerOf = (f: Filter, on: string[]) => on.map((v) => one(f, v)).join(' or ');
export const sentenceOf = (value: FilterValue, f: Filter) => `${f.label} ${wayWords[howOf(value, f)]} ${answerOf(f, value.on[f.id] ?? []) || 'nothing yet'}`;
/** What is on, in the order it was added. adding is there before it has an answer. */
export function rulesOf(value: FilterValue, filters: Filter[], adding: string | undefined): Filter[] {
  const ids = Object.keys(value.on).filter((id) => value.on[id]!.length || id === adding);
  if (adding && !ids.includes(adding)) ids.push(adding);
  return ids.flatMap((id) => filters.find((f) => f.id === id) ?? []);
}
export const answer = (value: FilterValue, id: string, on: string[]): FilterValue => ({ ...value, on: { ...value.on, [id]: on } });
export const change = (value: FilterValue, id: string, how: How): FilterValue => ({ ...value, how: { ...value.how, [id]: how } });
export function without(value: FilterValue, id: string): FilterValue {
  const { [id]: _on, ...on } = value.on;
  const next: FilterValue = { ...value, on };
  if (value.how) { const { [id]: _how, ...how } = value.how; next.how = how; }
  return next;
}
/** The same things are on, whatever order they were added in. */
export function same(a: FilterValue, b: FilterValue, filters: Filter[], sorts: { value: string }[]): boolean {
  const plain = (v: FilterValue) => JSON.stringify([v.search.trim(), v.sort ?? sorts[0]?.value ?? '', filters.map((f) => { const on = v.on[f.id] ?? []; return on.length ? [howOf(v, f), [...on].sort()] : 0; })]);
  return plain(a) === plain(b);
}
type View = NonNullable<FilterToolbarProps['views']>[number];
/** Which view is open, and whether what is set has moved on from it. */
export function standing({ value, filters = [], sorts = [], views = [], view }: Pick<FilterToolbarProps, 'value' | 'filters' | 'sorts' | 'views' | 'view'>) {
  const at = Math.max(0, views.findIndex((v) => v.id === view));
  const open: View | undefined = views[at];
  const start = open?.value ?? { search: '', on: {} };
  return { open, start, first: at === 0, changed: !same(value, start, filters, sorts) };
}
