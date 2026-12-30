'use client';
import { useContext, useId, useRef, useState } from 'react';
import { FieldContext } from '../form-field/field-context';
import { IconButton } from '../icon-button/icon-button.web';
import '../input/input.css';
import { Month, settle } from '../shared/month.web';
import { Popup } from '../shared/popup.web';
import { useNarrow } from '../shared/size.web';
import './date-picker.css';
import type { DatePickerProps } from './date-picker.props';
import { Reels } from './reels.web';
import { useTypedDate } from './use-typed-date';

export function DatePicker(props: DatePickerProps) {
  const { value, min, max, unavailable, calendar: wanted = true, reels, locale = 'en-GB', label, disabled } = props;
  const field = useContext(FieldContext);
  const own = useId();
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const typed = useTypedDate(props);
  if (!field && !label) console.error('DatePicker needs a FormField around it, or a label.');
  // On a wide screen the field is quicker than any reel, so it stands alone.
  const narrow = useNarrow();
  const calendar = wanted && (!reels || narrow);
  const what = reels ? 'date' : 'calendar';
  const close = () => { setOpen(false); input.current?.focus(); };
  return (
    <div className="ds-date" onBlur={(e) => { if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <div
        ref={box}
        className="ds-input"
        data-invalid={field?.error || typed.unusable ? true : undefined}
        data-off={disabled || undefined}
        onClick={(e) => { if (!(e.target as Element).closest('button')) input.current?.focus(); }}
      >
        <input
          ref={input}
          id={field?.id ?? own}
          className="ds-input-control"
          data-numeric
          type="text"
          autoComplete="off"
          value={typed.text}
          disabled={disabled}
          aria-label={field ? undefined : label}
          aria-describedby={field?.describedBy}
          aria-invalid={field?.error || typed.unusable ? true : undefined}
          aria-required={field?.required || undefined}
          onChange={(e) => typed.type(e.target.value)}
          onBlur={typed.leave}
          onKeyDown={(e) => { if (e.key === 'ArrowDown' && calendar && !disabled) { e.preventDefault(); setOpen(true); } }}
        />
        {calendar && !disabled && <IconButton icon="calendar" label={open ? `Close ${what}` : `Open ${what}`} size="sm" onPress={() => (open ? close() : setOpen(true))} />}
      </div>
      {open && reels && calendar && (
        <Popup anchor={box} onClose={close} role="dialog" aria-label={field?.label ?? label} onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } }}>
          <Reels value={value} locale={locale} min={min} max={max} onPick={typed.pick} onDone={close} />
        </Popup>
      )}
      {open && !reels && (
        <Popup anchor={box} onClose={close} role="dialog" aria-label={field?.label ?? label} className="ds-date-panel">
          <Month focus value={value} locale={locale} min={min} max={max} unavailable={unavailable} onClose={close} onPick={(day) => { typed.pick(day); setTimeout(close, settle(box.current)); }} />
        </Popup>
      )}
    </div>
  );
}
