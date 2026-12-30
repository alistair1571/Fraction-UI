import { useContext, useId, useRef, useState } from 'react';
import { FieldContext } from '../form-field/field-context';
import { IconButton } from '../icon-button/icon-button.web';
import { Popup } from '../shared/popup.web';
import { Dial } from './dial.web';
import type { TimePickerProps } from './time-picker.props';
import { useTypedTime } from './use-typed-time';

/** The field, with a clock face under it in place of a list. On a phone the face comes from the bottom. */
export function DialField(props: TimePickerProps) {
  const { value, every, min, max, from, locale = 'en-GB', label, disabled } = props;
  const field = useContext(FieldContext);
  const own = useId();
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const typed = useTypedTime(props);
  const close = () => { setOpen(false); input.current?.focus({ preventScroll: true }); };
  const least = [min, from].filter((x) => x !== undefined).toSorted().at(-1);
  return (
    <div className="ds-time" onBlur={(e) => { if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }} onKeyDown={(e) => { if (open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } }}>
      <div ref={box} className="ds-input" data-invalid={field?.error || typed.unusable ? true : undefined} data-off={disabled || undefined} onClick={(e) => { if (!(e.target as Element).closest('button')) input.current?.focus(); }}>
        <input
          ref={input} id={field?.id ?? own} className="ds-input-control" data-numeric type="text" autoComplete="off" value={typed.text ?? typed.written} disabled={disabled}
          aria-label={field ? undefined : label} aria-describedby={field?.describedBy} aria-invalid={field?.error || typed.unusable ? true : undefined} aria-required={field?.required || undefined}
          onChange={(e) => typed.type(e.target.value)} onBlur={typed.leave} onKeyDown={(e) => { if (e.key === 'ArrowDown' && !disabled && !open) { e.preventDefault(); setOpen(true); } }}
        />
        {!disabled && <span className="ds-time-open" data-open={open || undefined}><IconButton icon="expand" label={open ? 'Close clock' : 'Open clock'} size="sm" onPress={() => (open ? close() : setOpen(true))} /></span>}
      </div>
      {open && <Popup anchor={box} onClose={close} role="dialog" aria-label={field?.label ?? label} className="ds-dial-panel"><Dial value={value} onPick={typed.pick} onDone={close} locale={locale} min={least} max={max} {...(every ? { every } : {})} /></Popup>}
    </div>
  );
}
