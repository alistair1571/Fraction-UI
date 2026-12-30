'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Button } from '../button/button.web';
import { Checkbox } from '../checkbox/checkbox.web';
import { Glyph } from '../icon/icon.web';
import { Input } from '../input/input.web';
import { RadioGroup } from '../radio-group/radio-group.web';
import { MenuList } from '../shared/menu-list.web';
import { play, useMoves } from '../shared/motion.web';
import { Roll } from '../shared/roll.web';
import '../shared/tags.css';
import { Sheet } from '../sheet/sheet.web';
import './filter-toolbar.css';
import { One, type Change } from './one.web';
import { inSentences } from './rules';
import { Sentences } from './sentences.web';
import { Views } from './views.web';
import { chosen, cleared, figure, pause, sortOf, toggled, type FilterToolbarProps, type FilterValue } from './filter-toolbar.props';

export function FilterToolbar(props: FilterToolbarProps) {
  const { label, value, onChange, filters = [], sorts = [], searchFor, results } = props;
  const reads = inSentences(filters);
  const some = props.views?.length || props.onKeep;
  const box = useRef<HTMLDivElement>(null);
  const tags = useRef<HTMLUListElement>(null);
  const [text, setText] = useState(value.search);
  const [sheet, setSheet] = useState(false);
  const [said, setSaid] = useState('');
  // Typing and choosing can cross. Each change starts from the newest value.
  const newest = useRef(value);
  const sent = useRef(value.search);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { newest.current = value; if (value.search !== sent.current) { sent.current = value.search; setText(value.search); } }, [value]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const send = (next: FilterValue) => { newest.current = next; onChange(next); };
  const search = (to: string, now = false) => {
    setText(to);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { if (sent.current === to) return; sent.current = to; send({ ...newest.current, search: to }); }, now ? 0 : pause);
  };

  // A choice flies from the list to its place among the tags.
  const flying = useRef<{ key: string; box: DOMRect }>(undefined);
  const change: Change = (next, from) => { flying.current = from; send({ ...next, search: newest.current.search }); };
  const all = chosen(value, filters);
  useMoves(tags);
  useLayoutEffect(() => {
    const from = flying.current;
    const el = from && tags.current?.querySelector<HTMLElement>(`[data-key="${CSS.escape(from.key)}"]`);
    if (!el) return;
    flying.current = undefined;
    const to = el.getBoundingClientRect();
    play(el, [{ opacity: 0.4, transform: `translate(${from.box.left - to.left}px, ${from.box.top - to.top}px)` }, { opacity: 1, transform: 'none' }], 'move');
  });
  // When a tag goes, focus moves to the next one.
  const left = useRef<number>(undefined);
  useEffect(() => {
    if (left.current === undefined) return;
    const rest = [...(tags.current?.querySelectorAll<HTMLElement>('[data-key] > button') ?? [])];
    (rest[Math.min(left.current, rest.length - 1)] ?? box.current?.querySelector<HTMLElement>('input, .ds-filter-button'))?.focus();
    left.current = undefined;
  });

  // Without results, the last ones stay, muted, until the new number is known.
  const last = useRef(results);
  if (results !== undefined) last.current = results;
  const shown = last.current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!results) return;
    const wait = setTimeout(() => setSaid(results), 700);
    return () => clearTimeout(wait);
  }, [results]);

  const sort = sortOf(value, sorts);
  const ends = shown || sorts.length > 1;
  return (
    <div ref={box} className="ds-filters" role="search" aria-label={label}>
      {some && <Views {...props} change={send} />}
      {(!reads || searchFor) && <div className="ds-filters-line">
        {searchFor && <div className="ds-filters-search"><Input type="search" label={searchFor} placeholder={searchFor} value={text} onChange={(to) => search(to, to === '')} onSubmit={() => search(text, true)} /></div>}
        {!reads && <div className="ds-filters-each">{filters.map((f) => <One key={f.id} filter={f} value={value} change={change} />)}</div>}
        {!reads && (filters.length > 0 || sorts.length > 1) && <div className="ds-filters-all"><button className="ds-filter-button" type="button" aria-haspopup="dialog" data-on={all.length ? true : undefined} onClick={() => setSheet(true)}><Glyph name="filter" />Filters{all.length > 0 && <span className="ds-filter-count"><Roll text={String(all.length)} value={all.length} /></span>}{all.length > 0 && <span className="ds-hidden">{`, ${all.length} on`}</span>}</button></div>}
      </div>}
      {reads ? <Sentences filters={filters} value={value} change={send} latest={() => newest.current} /> : <div className="ds-filters-on" data-any={all.length ? true : undefined}>
        <ul ref={tags} className="ds-filters-tags" aria-label={`Filters on, ${all.length}`}>
          {all.map((x, i) => (
            <li key={x.key} className="ds-tag" data-key={x.key}>
              {x.label}
              <button className="ds-tag-remove" type="button" aria-label={`Remove ${x.label}`} onClick={() => { left.current = i; send(toggled(newest.current, x.filter, x.value)); }}><Glyph name="close" size="sm" /></button>
            </li>
          ))}
          {all.length > 0 && <li key="clear"><button className="ds-filters-clear" type="button" onClick={() => { left.current = 0; send(cleared(newest.current)); }}>Clear all</button></li>}
        </ul>
      </div>}
      {ends && (
        <div className="ds-filters-end" data-stays={reads || undefined}>
          <span className="ds-filters-results" data-stale={results === undefined || undefined}>{shown && <><Roll text={shown} value={figure(shown)} /><span className="ds-hidden">{shown}</span></>}</span>
          {sorts.length > 1 && (
            <MenuList items={sorts.map((s) => ({ label: s.label, chosen: s === sort, onPress: () => send({ ...newest.current, sort: s.value }) }))} title="Order" name="Order">
              {(trigger) => <button {...trigger} className="ds-filters-sort" aria-label={`Order, ${sort!.label}`}>{sort!.label}<Glyph name="expand" size="sm" /></button>}
            </MenuList>
          )}
        </div>
      )}
      <span className="ds-hidden" role="status">{said}</span>
      <Sheet open={sheet} onClose={() => setSheet(false)} title="Filters" action={{ label: shown ? `Show ${shown}` : 'Show', onPress: () => setSheet(false) }}>
        {filters.map((f) => (f.one
          ? <RadioGroup key={f.id} label={f.label} value={value.on[f.id]?.[0] ?? ''} onChange={(v) => send({ ...newest.current, on: { ...newest.current.on, [f.id]: v ? [v] : [] } })} options={[{ value: '', label: 'Any' }, ...(f.options ?? []).map((o) => ({ value: o.value, label: o.label, ...(o.count === undefined ? {} : { aside: String(o.count) }) }))]} />
          : <fieldset key={f.id} className="ds-filters-set"><legend>{f.label}</legend>{(f.options ?? []).map((o) => <Checkbox key={o.value} label={o.count === undefined ? o.label : `${o.label} (${o.count})`} value={(value.on[f.id] ?? []).includes(o.value)} onChange={() => send(toggled(newest.current, f, o.value))} />)}</fieldset>))}
        {sorts.length > 1 && <RadioGroup label="Order" value={sort!.value} onChange={(v) => send({ ...newest.current, sort: v })} options={sorts} />}
        {all.length > 0 && <Button label="Clear all" variant="secondary" onPress={() => send(cleared(newest.current))} />}
      </Sheet>
    </div>
  );
}
