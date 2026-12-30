import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Button } from '../button/button.web';
import { Glyph } from '../icon/icon.web';
import { Input } from '../input/input.web';
import { MenuList } from '../shared/menu-list.web';
import { Month, settle } from '../shared/month.web';
import { useMoves } from '../shared/motion.web';
import { Popup } from '../shared/popup.web';
import type { FilterToolbarProps, FilterValue } from './filter-toolbar.props';
import { One } from './one.web';
import { answer, answerOf, change, howOf, rulesOf, sentenceOf, wayWords, waysOf, without } from './rules';

type Filter = NonNullable<FilterToolbarProps['filters']>[number];

/** The answer when it is a day or an amount: a calendar or a field, where it stands. */
function Asked({ filter, words, now, fresh, onAnswer, onDone }: { filter: Filter; words: string; now: string | undefined; fresh: boolean; onAnswer: (value: string) => void; onDone: () => void }) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(fresh);
  const [text, setText] = useState(now ?? '');
  const date = filter.takes === 'date';
  const close = (back = true) => { setOpen(false); if (back) button.current?.focus(); onDone(); };
  useEffect(() => { if (open && !date) panel.current?.querySelector('input')?.select(); }, [open, date]);
  const fine = text.trim() !== '' && Number.isFinite(Number(text));
  return (
    <span className="ds-filter" onKeyDown={(e) => { if (open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } }} onBlur={(e) => { if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close(false); }}>
      <button ref={button} type="button" className="ds-rule-part" data-open={open || undefined} aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? id : undefined} aria-label={`${filter.label}, ${words || 'choose'}`} onClick={() => { if (open) { close(); return; } setText(now ?? ''); setOpen(true); }}>{words || <span className="ds-rule-none">Choose</span>}</button>
      {open && (
        <Popup anchor={button} id={id} onClose={() => close(false)} role="dialog" aria-label={filter.label} className="ds-rule-panel">
          <div ref={panel}>
            {date ? <Month focus value={now || null} locale="en-GB" onClose={close} onPick={(day) => { setTimeout(() => { onAnswer(day); close(); }, settle(button.current)); }} /> : (
              <form className="ds-rule-ask" onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); if (fine) { onAnswer(text.trim()); close(); } }}>
                <Input type="number" label={filter.label} value={text} onChange={setText} />
                <Button label="Use" submit disabled={!fine} />
              </form>
            )}
          </div>
        </Popup>
      )}
    </span>
  );
}

/** What is on, as sentences. Each part can be pressed: how, and the answer. The name of the thing stays as it is. */
export function Sentences({ filters, value, change: send, latest }: { filters: Filter[]; value: FilterValue; change: (next: FilterValue) => void; latest: () => FilterValue }) {
  const list = useRef<HTMLUListElement>(null);
  const [adding, setAdding] = useState<string>();
  useMoves(list);
  const rules = rulesOf(value, filters, adding);
  const rest = filters.filter((f) => !rules.includes(f));
  // When one goes, focus moves to the next.
  const left = useRef<number>(undefined);
  useEffect(() => {
    if (left.current === undefined) return;
    const all = [...(list.current?.querySelectorAll<HTMLElement>('.ds-rule .ds-tag-remove') ?? [])];
    (all[Math.min(left.current, all.length - 1)] ?? list.current?.querySelector<HTMLElement>('.ds-rule-add'))?.focus();
    left.current = undefined;
  });
  const done = (f: Filter) => { if (adding === f.id) setAdding(undefined); if (!(latest().on[f.id] ?? []).length && f.id in latest().on) send(without(latest(), f.id)); };
  const set = (f: Filter, next: FilterValue) => { if (!(next.on[f.id] ?? []).length) setAdding(f.id); send({ ...next, search: latest().search }); };
  const part = (f: Filter): ReactNode => {
    const words = answerOf(f, value.on[f.id] ?? []), fresh = adding === f.id && !words;
    if (f.options?.length || !f.takes || f.takes === 'choice') return <One filter={f} value={value} words={words} fresh={fresh} change={(next) => set(f, next)} onDone={() => done(f)} />;
    return <Asked filter={f} words={words} now={value.on[f.id]?.[0]} fresh={fresh} onAnswer={(v) => send(answer(latest(), f.id, [v]))} onDone={() => done(f)} />;
  };
  return (
    <ul ref={list} className="ds-rules" aria-label={`Filters on, ${rules.length}`}>
      {rules.map((f, i) => {
        const ways = waysOf(f), how = howOf(value, f);
        return (
          <li key={f.id} className="ds-rule" data-key={f.id}>
            <span className="ds-rule-name">{f.label}</span>
            {ways.length > 1
              ? <MenuList align="start" title={f.label} name={`How ${f.label} is compared`} items={ways.map((w) => ({ label: wayWords[w], chosen: w === how, onPress: () => send(change(latest(), f.id, w)) }))}>{(trigger) => <button {...trigger} className="ds-rule-part" data-how="" aria-label={`${f.label}, ${wayWords[how]}, change how`}>{wayWords[how]}</button>}</MenuList>
              : <span className="ds-rule-how">{wayWords[how]}</span>}
            {part(f)}
            <button className="ds-tag-remove" type="button" aria-label={`Remove ${sentenceOf(value, f)}`} onClick={() => { left.current = i; setAdding(undefined); send(without(latest(), f.id)); }}><Glyph name="close" size="sm" /></button>
          </li>
        );
      })}
      {rest.length > 0 && (
        <li key="add" className="ds-rules-end">
          <MenuList align="start" title="Add a filter" name="Add a filter" items={rest.map((f) => ({ label: f.label, onPress: () => setAdding(f.id) }))}>
            {(trigger) => <button {...trigger} className="ds-rule-add"><Glyph name="add" size="sm" />Add a filter</button>}
          </MenuList>
        </li>
      )}
      {rules.some((f) => value.on[f.id]?.length) && <li key="clear" className="ds-rules-end"><button className="ds-filters-clear" type="button" onClick={() => { left.current = 0; setAdding(undefined); const { how: _how, ...now } = latest(); send({ ...now, on: {} }); }}>Clear all</button></li>}
    </ul>
  );
}
