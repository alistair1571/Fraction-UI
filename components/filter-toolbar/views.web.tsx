import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '../button/button.web';
import { Glyph } from '../icon/icon.web';
import { Input } from '../input/input.web';
import { Glide } from '../shared/glide.web';
import { useMoves } from '../shared/motion.web';
import { Popup } from '../shared/popup.web';
import type { FilterToolbarProps, FilterValue } from './filter-toolbar.props';
import { standing } from './rules';

/** Sets of filters under a name, and what to do when one has been changed. */
export function Views(props: FilterToolbarProps & { change: (next: FilterValue) => void }) {
  const { value, views = [], onView, onKeep, change } = props;
  const id = useId();
  const row = useRef<HTMLDivElement>(null);
  const acts = useRef<HTMLSpanElement>(null);
  const keep = useRef<HTMLSpanElement>(null);
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const { open, start, first, changed } = standing(props);
  useMoves(acts, { way: 'side' });
  // Only the line of names moves, never the page.
  useEffect(() => { const box = row.current, on = box?.querySelector('[data-chosen]')?.getBoundingClientRect(), at = box?.getBoundingClientRect(); if (!on || !at) return; if (on.left < at.left) box!.scrollLeft += on.left - at.left; else if (on.right > at.right) box!.scrollLeft += on.right - at.right; }, [open?.id]);
  useEffect(() => { if (!changed) { setNaming(false); setError(''); } }, [changed]);
  const close = () => { setNaming(false); keep.current?.querySelector('button')?.focus(); };
  const save = async (as: { id: string } | { label: string }) => {
    setError('');
    const done = await onKeep!(value, as).catch(() => 'It could not be kept. Try again');
    if (done === true) { setNaming(false); setName(''); return true; }
    setError(done);
    return false;
  };
  const alone = first || !open;
  return (
    <div className="ds-views">
      {views.length > 0 && (
        <div ref={row} className="ds-views-row" role="group" aria-label="Views">
          <Glide on="[data-chosen]" />
          {views.map((v) => {
            const on = v === open;
            return (
              <button key={v.id} type="button" className="ds-view" data-chosen={on || undefined} aria-pressed={on} onClick={() => { if (on && !changed) return; onView?.(v.id); change(v.value); }}>
                {v.shared && <Glyph name="user" size="sm" />}{v.label}{v.shared && <span className="ds-hidden">, shared</span>}
                {on && changed && <><span className="ds-view-dot" /><span className="ds-hidden">, changed</span></>}
              </button>
            );
          })}
        </div>
      )}
      {changed && (onKeep || views.length > 0) && (
        <span ref={acts} className="ds-views-acts">
          {views.length > 0 && <Button label="Put back" size="sm" variant="quiet" onPress={() => change(start)} />}
          {onKeep && !alone && <Button label={open!.shared ? 'Keep for everyone' : 'Keep'} size="sm" variant="secondary" doneLabel="Kept" onPress={() => save({ id: open!.id })} />}
          {onKeep && (
            <span ref={keep} className="ds-filter" onKeyDown={(e) => { if (naming && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } }}>
              <Button label={alone ? 'Keep as a view' : 'Keep as a new view'} size="sm" variant={alone ? 'secondary' : 'quiet'} onPress={() => { setError(''); setNaming(!naming); }} />
              {naming && (
                <Popup anchor={keep} align="end" onClose={() => setNaming(false)} role="dialog" aria-label="Name this view" className="ds-rule-panel">
                  <form className="ds-rule-ask" onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); }}>
                    <Named value={name} onChange={setName} error={error} id={id} />
                    <Button label="Keep" submit disabled={!name.trim()} onPress={() => save({ label: name.trim() })} />
                  </form>
                </Popup>
              )}
            </span>
          )}
        </span>
      )}
      <span className="ds-views-error" role="alert">{error && !naming ? error : ''}</span>
    </div>
  );
}

function Named({ value, onChange, error, id }: { value: string; onChange: (v: string) => void; error: string; id: string }) {
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => box.current?.querySelector('input')?.focus({ preventScroll: true }), []);
  return <span ref={box} className="ds-rule-named"><Input label="Name of the view" placeholder="To chase today" value={value} onChange={onChange} />{error && <span id={id} role="alert" className="ds-views-error">{error}</span>}</span>;
}
