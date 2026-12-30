import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { addDays, addMonths, allowed, firstDay, full, monthName, today, weekday, weekdays, weeksOf } from '../date-picker/dates';
import { IconButton } from '../icon-button/icon-button.web';
import { Glide } from './glide.web';
import { Beside } from './beside.web';
import { timing } from './motion.web';
import './month.css';

export interface MonthProps {
  /** The chosen day, or the two ends of a range. */
  value: string | null; end?: string | null; locale: string; min?: string | undefined; max?: string | undefined; unavailable?: ((day: string) => boolean) | undefined;
  onPick: (day: string) => void; onClose?: () => void;
  /** Takes focus as it opens. Left out for one that is always on the page, and for documentation. */
  focus?: boolean; months?: 1 | 2; /** Always six weeks high. */ steady?: boolean; wide?: boolean; busy?: boolean;
  note?: ((day: string) => string | undefined) | undefined; onMonth?: ((month: string) => void) | undefined;
  /** What a day is in a range, read after its name. */ part?: (day: string) => string;
  /** Changing it moves the calendar to that day. */ show?: string | null;
}

export function Month({ value, end, locale, min, max, unavailable, focus = false, months = 1, steady, wide, busy, note, onPick, onClose, onMonth, part, show }: MonthProps) {
  const now = today();
  const hold = (day: string) => (min && day < min ? min : max && day > max ? max : day);
  // The day the arrow keys are on, and the first month on show.
  const [at, setAt] = useState(() => hold(show ?? value ?? now));
  const [from, setFrom] = useState(at.slice(0, 7));
  const [way, setWay] = useState<'on' | 'back'>();
  const [over, setOver] = useState<string>();
  const [asked, setAsked] = useState(show);
  const grid = useRef<HTMLDivElement>(null);
  const byKey = useRef(focus);
  const lastMonth = (m: string) => addMonths(`${m}-01`, months - 1).slice(0, 7);
  const turn = (month: string) => { if (month === from) return; setWay(month > from ? 'on' : 'back'); setFrom(month); onMonth?.(month); };
  const go = (day: string, key: boolean) => {
    const to = hold(day);
    const month = to.slice(0, 7);
    byKey.current = key;
    setAt(to);
    if (month < from) turn(month); else if (month > lastMonth(from)) turn(addMonths(`${month}-01`, 1 - months).slice(0, 7));
  };
  if (show !== asked) { setAsked(show); if (show) { const month = show.slice(0, 7); setAt(show); if (month < from || month > lastMonth(from)) { setWay(month > from ? 'on' : 'back'); setFrom(month); } } }
  const step = (n: number) => { const month = addMonths(`${from}-01`, n).slice(0, 7); byKey.current = false; turn(month); setAt(hold(addMonths(at, n))); };
  useEffect(() => { if (byKey.current) grid.current?.querySelector<HTMLElement>('.ds-month-page:not([data-leaving]) .ds-day[tabindex="0"]')?.focus({ preventScroll: true }); }, [at, from]);

  const keys = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && onClose) { e.preventDefault(); e.stopPropagation(); onClose(); return; }
    if (!(e.target as Element).closest('[role=grid]')) return;
    const start = (weekday(at) - firstDay(locale) + 7) % 7;
    const to = { ArrowLeft: addDays(at, -1), ArrowRight: addDays(at, 1), ArrowUp: addDays(at, -7), ArrowDown: addDays(at, 7), Home: addDays(at, -start), End: addDays(at, 6 - start), PageUp: addMonths(at, e.shiftKey ? -12 : -1), PageDown: addMonths(at, e.shiftKey ? 12 : 1) }[e.key];
    if (to) { e.preventDefault(); go(to, true); }
  };
  // In a range that waits for its last day, the days up to the pointer are shaded.
  const ranged = end !== undefined;
  const last = end ?? (ranged && value && over && over > value ? over : null);
  const place = (day: string) => (!ranged || !value || !last || last <= value || day < value || day > last ? undefined : day === value ? 'start' : day === last ? 'end' : 'mid');
  const shown = Array.from({ length: months }, (_, i) => addMonths(`${from}-01`, i));
  const focusable = shown.some((m) => at.startsWith(m.slice(0, 7))) ? at : shown[0]!;
  return (
    <div className="ds-month" data-wide={wide || undefined} data-busy={busy || undefined} onKeyDown={keys}>
      <div className="ds-month-ends">
        <IconButton icon="previous" label="Previous month" size="sm" disabled={!!min && from <= min.slice(0, 7)} onPress={() => step(-1)} />
        <IconButton icon="forward" label="Next month" size="sm" disabled={!!max && lastMonth(from) >= max.slice(0, 7)} onPress={() => step(1)} />
      </div>
      <span className="ds-hidden" aria-live="polite">{way ? shown.map((m) => monthName(m, locale)).join(' and ') : ''}</span>
      <div ref={grid} className="ds-month-view ds-beside" data-way={way} onPointerLeave={() => setOver(undefined)} onPointerOver={ranged ? (e) => { const day = (e.target as Element).closest<HTMLElement>('.ds-day')?.dataset.day; if (e.pointerType === 'mouse' && day) setOver(day); } : undefined}>
        <Beside key={from} className="ds-month-page">
          {!ranged && <Glide on=".ds-day[data-on]" look="chosen" />}
          {shown.map((month) => {
            const weeks = weeksOf(month, locale);
            while (steady && weeks.length < 6) weeks.push(Array(7).fill(null));
            return (
              <div key={month} className="ds-month-one">
                <div className="ds-month-name" aria-hidden="true">{monthName(month, locale)}</div>
                <table className="ds-month-grid" role="grid" aria-label={monthName(month, locale)} aria-busy={busy || undefined}>
                  <thead><tr>{weekdays(locale).map((d) => <th key={d.long} className="ds-month-weekday" scope="col" abbr={d.long}>{d.short}</th>)}</tr></thead>
                  <tbody>
                    {weeks.map((week, i) => (
                      <tr key={i}>
                        {week.map((day, j) => {
                          if (!day) return <td key={j} className="ds-month-cell"><span className="ds-day" aria-hidden="true" /></td>;
                          const ok = !busy && allowed(day, min, max, unavailable);
                          const on = day === value || (!!end && day === end);
                          const words = ok || busy ? note?.(day) : undefined;
                          return (
                            <td key={j} className="ds-month-cell" role="gridcell" aria-selected={on || !!place(day)} data-range={place(day)}>
                              <button
                                className="ds-day"
                                type="button"
                                tabIndex={day === focusable ? 0 : -1}
                                // Not disabled for real, so that the arrow keys can reach it and hear why.
                                aria-disabled={ok ? undefined : true}
                                aria-current={day === now ? 'date' : undefined}
                                aria-label={[full(day, locale), words, part?.(day), !ok && !busy && 'unavailable'].filter(Boolean).join(', ')}
                                data-day={day}
                                data-on={on || undefined}
                                onFocus={() => { if (ranged) setOver(day); }}
                                onClick={() => { if (ok) { byKey.current = false; setAt(day); onPick(day); } }}
                              >
                                <span className="ds-day-number">{Number(day.slice(8))}</span>
                                {note && <span className="ds-day-note" data-note={words ?? ''} />}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}
        </Beside>
      </div>
    </div>
  );
}

/** How long to leave a calendar open after a choice, so that people see it land. */
export const settle = (el: Element | null) => (el ? timing(el, 'effect').ms : 0);
