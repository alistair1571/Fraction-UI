import { useState } from 'react';
import { allowed, parse, short } from './dates';
import type { DatePickerProps } from './date-picker.props';

/** Keeps what people type apart from the date it means, so half a date can stay in the field. */
export function useTypedDate({ value, onChange, min, max, unavailable, locale = 'en-GB' }: DatePickerProps) {
  const written = value ? short(value, locale) : '';
  const [text, setText] = useState(written);
  const [sent, setSent] = useState(value);
  const [left, setLeft] = useState(true);
  // The value was changed from outside, so the text follows it.
  if (value !== sent) { setSent(value); setText(written); }
  const send = (next: string | null) => { if (next === value) return; setSent(next); onChange(next); };
  return {
    text,
    /** Something is written that is not a date people can choose, and they have left the field. */
    unusable: left && text.trim() !== '' && !value,
    type: (next: string) => { setText(next); setLeft(false); const day = parse(next, locale, min, max); send(day && allowed(day, min, max, unavailable) ? day : null); },
    leave: () => { setLeft(true); if (value) setText(written); },
    pick: (day: string) => { setText(short(day, locale)); setLeft(true); send(day); },
  };
}
