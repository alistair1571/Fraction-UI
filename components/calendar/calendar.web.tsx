'use client';
import { useRef, useState } from 'react';
import { Button } from '../button/button.web';
import { full, monthName, today } from '../date-picker/dates';
import { Month } from '../shared/month.web';
import { useGrow } from '../shared/motion.web';
import './calendar.css';
import type { CalendarProps } from './calendar.props';
import { anyFree } from './free';

export function Calendar({ label, value, onChange, min, max, unavailable, note, onMonth, busy, nextFree, locale = 'en-GB' }: CalendarProps) {
  const foot = useRef<HTMLDivElement>(null);
  useGrow(foot);
  const [month, setMonth] = useState((value ?? (min && min > today() ? min : today())).slice(0, 7));
  const [show, setShow] = useState<string | null>(null);
  const none = !busy && !anyFree(month, min, max, unavailable);
  return (
    <div className="ds-calendar" role="group" aria-label={label}>
      <Month steady wide value={value} locale={locale} min={min} max={max} unavailable={unavailable} note={note} busy={busy} show={show} onMonth={(m) => { setMonth(m); setShow(null); onMonth?.(m); }} onPick={onChange} />
      <div ref={foot} className="ds-calendar-foot" role="status">
        {none && (
          <div className="ds-calendar-none">
            <span>{`No free days in ${monthName(`${month}-01`, locale)}`}</span>
            {nextFree && <Button size="sm" variant="secondary" label={`Next free: ${full(nextFree, locale).replace(/ \d{4}$/, '')}`} onPress={() => { setShow(nextFree); setMonth(nextFree.slice(0, 7)); onMonth?.(nextFree.slice(0, 7)); }} />}
          </div>
        )}
      </div>
    </div>
  );
}
