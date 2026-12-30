'use client';
import { useContext, useId, useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { FieldContext } from '../form-field/field-context';
import { Glyph } from '../icon/icon.web';
import '../input/input.css';
import { Fold } from '../shared/fold.web';
import { shake } from '../shared/motion.web';
import { Roll } from '../shared/roll.web';
import './number-field.css';
import { allOf, type NumberFieldProps } from './number-field.props';
import { useNumber } from './use-number';

export function NumberField(props: NumberFieldProps) {
  const { value, min = 0, max, unit, size = 'lg', label, add, saving = false, disabled } = props;
  const field = useContext(FieldContext);
  const own = useId();
  const middle = useRef<HTMLSpanElement>(null);
  // It cannot go further, and it shows so.
  const number = useNumber(props, () => { if (middle.current) shake(middle.current); });
  if (!field && !label) console.error('NumberField needs a FormField around it, or a label.');
  const name = field?.label ?? label;
  const box = useRef<HTMLDivElement>(null);
  const some = add === undefined || value !== 0;
  const had = useRef(some);
  // Focus goes to what took its place, if it was here.
  useLayoutEffect(() => {
    if (had.current === some) return;
    had.current = some;
    if (box.current?.contains(document.activeElement)) box.current?.querySelector<HTMLElement>(some ? '.ds-number-step:last-of-type' : '.ds-add-first')?.focus({ preventScroll: true });
  }, [some]);
  const last = add !== undefined && value === 1;
  const keys = (e: KeyboardEvent) => {
    const done: Record<string, () => void> = { ArrowUp: () => number.by(1), ArrowDown: () => number.by(-1), PageUp: () => number.by(10), PageDown: () => number.by(-10), Home: () => number.to(min), End: () => { if (max !== undefined) number.to(max); } };
    if (done[e.key] && (e.key !== 'End' || max !== undefined)) { e.preventDefault(); done[e.key]!(); }
    else if (e.key === 'Enter') number.leave();
  };
  const button = (n: 1 | -1) => (
    <button
      className="ds-number-step"
      type="button"
      // The arrow keys do the same, so these are not stops of their own.
      tabIndex={-1}
      aria-label={n < 0 && last ? `Take out ${name}` : `${n > 0 ? 'More' : 'Fewer'}, ${name}`}
      disabled={disabled || (n > 0 ? number.high : number.low)}
      onPointerDown={(e) => { if (e.button === 0) { e.currentTarget.setPointerCapture?.(e.pointerId); number.start(n); } }}
      onPointerUp={number.stop}
      onPointerCancel={number.stop}
      onLostPointerCapture={number.stop}
      // A press without a pointer: a screen reader, or a script.
      onClick={(e) => { if (e.detail === 0) { number.by(n); number.stop(); } }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {n < 0 && add !== undefined ? <span key={String(last)} className="ds-add-sign"><Glyph name={last ? 'delete' : 'remove'} /></span> : <Glyph name={n > 0 ? 'add' : 'remove'} />}
    </button>
  );
  const width = Math.max(2, String(max ?? 99).length, number.text.length);
  const whole = (
    <div className="ds-input ds-number" inert={!some} data-saving={saving || undefined} data-size={size} data-invalid={field?.error ? true : undefined} data-off={disabled || undefined}>
      {button(-1)}
      <span ref={middle} className="ds-number-middle" data-typing={number.typing || undefined} style={{ '--ds-digits': width } as CSSProperties}>
        <span className="ds-number-face">
          <input
            id={field?.id ?? own}
            className="ds-input-control"
            type="text"
            inputMode={(props.step ?? 1) % 1 ? 'decimal' : 'numeric'}
            autoComplete="off"
            role="spinbutton"
            value={number.text}
            disabled={disabled}
            aria-label={field ? undefined : label}
            aria-describedby={field?.describedBy}
            aria-invalid={field?.error ? true : undefined}
            aria-required={field?.required || undefined}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={value ?? undefined}
            aria-valuetext={value === null ? 'Empty' : unit ? `${value} ${unit}` : undefined}
            onFocus={(e) => e.target.select()}
            onChange={(e) => number.type(e.target.value)}
            onBlur={number.leave}
            onKeyDown={keys}
          />
          {/* What is seen, so that the digits can roll. The field's own text is under it, and shows while people type. */}
          {!number.typing && value !== null && <Roll text={number.text} value={value} />}
        </span>
        {unit && <span className="ds-number-unit" aria-hidden="true">{unit}</span>}
      </span>
      {button(1)}
      <span className="ds-hidden" role="status">{saving ? 'Saving' : number.said}</span>
    </div>
  );
  if (add === undefined) return whole;
  const full = number.high && max !== undefined;
  return (
    <div ref={box} className="ds-add" data-size={size} data-some={some || undefined}>
      <div className="ds-add-box">
        <button className="ds-add-first" type="button" inert={some} disabled={disabled} aria-label={`${add} ${name}`} onClick={() => number.by(1)}>{add}</button>
        {whole}
      </div>
      <Fold open={full}><small className="ds-add-note">{allOf(max ?? 0)}</small></Fold>
      <span className="ds-hidden" role="status">{full ? allOf(max) : ''}</span>
    </div>
  );
}
