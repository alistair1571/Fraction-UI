import { useState } from 'react';
import type { TimePickerProps } from './time-picker.props';
import { allowed, parse, show } from './times';

/** Keeps what people type apart from the time it means, so half a time can stay in the field. */
export function useTypedTime({ value, onChange, min, max, locale = 'en-GB' }: TimePickerProps) {
  const [text, setText] = useState<string | null>(null);
  const [sent, setSent] = useState(value);
  const [left, setLeft] = useState(true);
  if (value !== sent) { setSent(value); setText(null); }
  const send = (next: string | null) => { if (next === value) return; setSent(next); onChange(next); };
  return {
    text,
    written: value ? show(value, locale) : '',
    unusable: left && !!text?.trim() && !value,
    type: (next: string) => { setText(next); setLeft(false); const time = parse(next); send(time && allowed(time, min, max) ? time : null); },
    leave: () => { setLeft(true); if (value || !text?.trim()) setText(null); },
    pick: (time: string) => { setText(null); setLeft(true); send(time); },
  };
}
