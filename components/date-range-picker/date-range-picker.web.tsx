'use client';
import { useContext, useEffect, useId, useRef, useState } from 'react';
import { Button } from '../button/button.web';
import { brief } from '../date-picker/dates';
import { useTypedDate } from '../date-picker/use-typed-date';
import { FieldContext } from '../form-field/field-context';
import { IconButton } from '../icon-button/icon-button.web';
import '../input/input.css';
import { Glide } from '../shared/glide.web';
import { Month } from '../shared/month.web';
import { Popup } from '../shared/popup.web';
import './date-range-picker.css';
import type { DateRangePickerProps } from './date-range-picker.props';
import { partOf, pressed, reach, said, tidy } from './range';

export function DateRangePicker({ value, onChange, names = ['Start', 'End'], min, max, unavailable, picks, locale = 'en-GB', label, disabled }: DateRangePickerProps) {
  const field = useContext(FieldContext);
  const own = useId();
  const box = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLInputElement>(null);
  const second = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [half, setHalf] = useState<0 | 1>(0);
  const [two, setTwo] = useState(false);
  // Shorter months where two long ones do not fit. The half being typed in is left alone.
  const [narrow, setNarrow] = useState(false);
  const [typing, setTyping] = useState<0 | 1>();
  useEffect(() => {
    if (!window.ResizeObserver) return;
    const see = new ResizeObserver(([entry]) => setNarrow(entry!.contentRect.width < 370));
    see.observe(box.current!);
    return () => see.disconnect();
  }, []);
  if (!field && !label) console.error('DateRangePicker needs a FormField around it, or a label.');
  const limits = { locale, ...(min ? { min } : {}), ...(max ? { max } : {}), ...(unavailable ? { unavailable } : {}) };
  const start = useTypedDate({ ...limits, value: value.start, onChange: (day) => onChange({ ...value, start: day }) });
  const end = useTypedDate({ ...limits, value: value.end, onChange: (day) => onChange({ ...value, end: day }) });
  const name = field?.label ?? label;
  useEffect(() => {
    if (!open || !window.matchMedia) return;
    const wide = window.matchMedia('(min-width: 720px)');
    const see = () => setTwo(wide.matches);
    see();
    wide.addEventListener('change', see);
    return () => wide.removeEventListener('change', see);
  }, [open]);

  const show = (which: 0 | 1) => { if (disabled) return; setHalf(which); setOpen(true); };
  const close = (back = true) => { setOpen(false); if (back) (half ? second : first).current?.focus(); };
  const pick = (day: string) => {
    const next = pressed(day, value, half);
    setHalf(next.half);
    onChange(tidy(next.value, min, max, unavailable));
  };
  // Put right only once people have finished typing, so nothing jumps under their hands.
  const leave = (which: 0 | 1) => {
    (which ? end : start).leave();
    const next = tidy(which === 0 && value.start && value.end && value.start > value.end ? { start: value.start, end: null } : value, min, max, unavailable);
    if (next.start !== value.start || next.end !== value.end) onChange(next);
  };
  const wrong = !!field?.error || start.unusable || end.unusable;
  const halves = [{ ref: first, typed: start, day: value.start, name: names[0] }, { ref: second, typed: end, day: value.end, name: names[1] }] as const;
  // The last day may not be past one that is taken.
  const last = half === 1 && value.start && !value.end ? reach(value.start, max, unavailable) : max;
  return (
    <div className="ds-range" role="group" aria-label={name} aria-describedby={field?.describedBy} onBlur={(e) => { if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <div ref={box} className="ds-input ds-range-box" data-open={open || undefined} data-invalid={wrong || undefined} data-off={disabled || undefined} onClick={(e) => { if (e.target === e.currentTarget) first.current?.focus(); }}>
        {/* It slides to the half that the next day will go in. */}
        <Glide on={open ? `[data-half="${half}"]` : '[data-none]'} />
        {halves.map((h, i) => (
          <span key={i} className="ds-range-half" data-half={i}>
            <input
              ref={h.ref}
              id={i === 0 ? field?.id ?? own : undefined}
              className="ds-input-control"
              data-numeric
              type="text"
              autoComplete="off"
              placeholder={h.name}
              value={narrow && h.day && typing !== i ? brief(h.day, locale) : h.typed.text}
              disabled={disabled}
              aria-label={`${name}, ${h.name}`}
              aria-invalid={wrong || undefined}
              aria-required={field?.required || undefined}
              onFocus={() => setHalf(i as 0 | 1)}
              onChange={(e) => { setTyping(i as 0 | 1); h.typed.type(e.target.value); }}
              onBlur={() => { setTyping(undefined); leave(i as 0 | 1); }}
              onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); show(i as 0 | 1); } else if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); close(); } }}
            />
          </span>
        ))}
        {!disabled && <IconButton icon="calendar" label={open ? 'Close calendar' : 'Open calendar'} size="sm" onPress={() => (open ? close() : show(value.start && !value.end ? 1 : 0))} />}
      </div>
      <span className="ds-hidden" role="status">{open ? said(value, locale) : ''}</span>
      {open && (
        <Popup anchor={box} onClose={close} role="dialog" aria-label={name} className="ds-range-panel">
          <div className="ds-range-in">
            {picks && (
              <div className="ds-range-picks" role="group" aria-label="Usual ranges">
                <Glide on="[aria-pressed='true']" />
                {picks.map((p) => <button key={p.label} className="ds-range-pick" type="button" aria-pressed={p.start === value.start && p.end === value.end} onClick={() => { setHalf(0); onChange({ start: p.start, end: p.end }); }}>{p.label}</button>)}
              </div>
            )}
            <Month focus value={value.start} end={value.end} locale={locale} months={two ? 2 : 1} min={min} max={last} unavailable={unavailable} show={value.start} part={(day) => partOf(day, value)} onClose={close} onPick={pick} />
          </div>
          <div className="ds-range-foot"><Button label="Done" size="lg" fullWidth onPress={close} /></div>
        </Popup>
      )}
    </div>
  );
}
