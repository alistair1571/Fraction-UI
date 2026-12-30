'use client';
import { useContext, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { FieldContext } from '../form-field/field-context';
import { Glyph } from '../icon/icon.web';
import { play } from '../shared/motion.web';
import { useAnchor } from '../shared/provider.web';
import './rating.css';
import { averageOf, meanings, part, reviews, starName, type RatingProps } from './rating.props';

const Star = ({ full, nth = 0, small }: { full: number; nth?: number; small?: boolean }) => (
  <span className="ds-star" data-on={full > 0 || undefined} data-small={small || undefined} style={{ '--ds-nth': nth, '--ds-part': full } as CSSProperties} aria-hidden="true"><Glyph name="star" /><span><Glyph name="star" /></span></span>
);

function Given({ label, value, onChange, words = meanings, disabled = false }: RatingProps) {
  const field = useContext(FieldContext);
  const row = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState<number>();
  const shown = over ?? value ?? 0;
  const set = (n: number | null) => {
    onChange?.(n);
    const el = n ? row.current!.children[n - 1]?.firstElementChild : undefined;
    if (el) play(el, [{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], 'move-fast');
  };
  const keys = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!step || disabled) return;
    e.preventDefault();
    const to = value === null ? 1 : Math.max(1, Math.min(5, value + step));
    if (to !== value) set(to);
    (row.current!.children[to - 1] as HTMLElement).focus();
  };
  return (
    <div className="ds-rating" data-off={disabled || undefined}>
      <div ref={row} id={field?.id} className="ds-rating-stars" role="radiogroup" aria-label={field?.label ?? label} aria-describedby={field?.describedBy} aria-invalid={field?.error ? true : undefined} aria-required={field?.required || undefined} aria-disabled={disabled || undefined} onPointerLeave={() => setOver(undefined)} onKeyDown={keys}>
        {words.map((word, i) => {
          const on = value === i + 1;
          return <button key={i} type="button" role="radio" aria-checked={on} aria-label={starName(i + 1, word)} tabIndex={on || (value === null && i === 0) ? 0 : -1} disabled={disabled} onPointerEnter={(e) => { if (e.pointerType !== 'touch') setOver(i + 1); }} onClick={() => { set(on ? null : i + 1); if (on) setOver(undefined); }}><Star full={i < shown ? 1 : 0} nth={i} /></button>;
        })}
      </div>
      <span className="ds-rating-word" aria-hidden="true"><span key={shown}>{shown ? words[shown - 1] : 'Choose from one to five'}</span></span>
    </div>
  );
}
function Anchor({ href, children }: { href: string | undefined; children: ReactNode }) {
  const anchor = useAnchor(href ?? '');
  return href === undefined ? <span className="ds-rated">{children}</span> : <a {...anchor} className="ds-rated">{children}</a>;
}
function Shown({ label, value, count = 0, href, spread }: RatingProps) {
  const average = averageOf(value, count);
  if (!average) return <Anchor href={href}><span className="ds-hidden">{label}: </span><small>{count ? reviews(count) : 'No reviews yet'}</small></Anchor>;
  const said = `${label}: ${average} out of 5, from ${reviews(count)}`;
  if (!spread) return <Anchor href={href}><span className="ds-hidden">{said}</span><Star full={1} small /><b aria-hidden="true">{average}</b><small aria-hidden="true">{reviews(count)}</small></Anchor>;
  const most = Math.max(...spread, 1);
  return (
    <div className="ds-rating-full">
      <Anchor href={href}><span className="ds-hidden">{said}</span><span className="ds-rating-figure" aria-hidden="true">{average}</span><span className="ds-rating-five" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <Star key={i} full={part(Number(average), i)} small />)}</span><small aria-hidden="true">from {reviews(count)}</small></Anchor>
      <ul className="ds-rating-spread" aria-label="How many gave each score">
        {[5, 4, 3, 2, 1].map((n) => { const many = spread[n - 1]!; return <li key={n}><span className="ds-hidden">{n} {n === 1 ? 'star' : 'stars'}: {many}</span><span aria-hidden="true">{n}</span><i style={{ '--ds-part': many / most } as CSSProperties} /><span aria-hidden="true">{many.toLocaleString('en-GB')}</span></li>; })}
      </ul>
    </div>
  );
}
export function Rating(props: RatingProps) { return props.onChange ? <Given {...props} /> : <Shown {...props} />; }
