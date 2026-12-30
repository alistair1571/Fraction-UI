'use client';
import { Button } from '../button/button.web';
import { Fold } from '../shared/fold.web';
import { Roll } from '../shared/roll.web';
import './countdown.css';
import { dateOf, partsOf, shortOf, spokenLeft, useLeft, type CountdownProps } from './countdown.props';

export function Countdown({ to, label, over, look = 'large', now, onOver, onMore, locale = 'en-GB' }: CountdownProps) {
  const { left, said } = useLeft({ to, onOver, ...(now ? { now } : {}) } as never);
  const date = <time dateTime={to}>{dateOf(to, locale)}</time>;
  const done = left === 0;
  const near = left !== undefined && left > 0 && left < 60;
  const heard = <span className="ds-hidden" role="status">{said === 'over' ? over : said && `${label} in ${said}`}</span>;
  const more = onMore && <Fold open={left !== undefined && left > 0 && left <= 120}><span className="ds-countdown-more"><Button label="More time" size="sm" variant="secondary" onPress={onMore} /></span></Fold>;
  if (look === 'line') {
    return (
      <span className="ds-countdown-line" role="timer" aria-live="off" data-near={near || undefined}>
        {done ? <span className="ds-countdown-over">{over}</span> : <span>{label} <span className="ds-hidden">until {date}, {left === undefined ? '' : `${spokenLeft(left)} left`}</span><strong aria-hidden="true">{left === undefined ? date : <>for <Roll text={shortOf(left)} value={-left} /></>}</strong></span>}
        {more}{heard}
      </span>
    );
  }
  return (
    <div className="ds-countdown" role="timer" aria-live="off" data-near={near || undefined} data-over={done || undefined}>
      <Fold open={!done}>
        <p className="ds-countdown-label">{label}</p>
        <div className="ds-countdown-parts" aria-hidden="true">
          {partsOf(left ?? 0).map((p) => <span key={p.unit} className="ds-countdown-part" data-on={(left === undefined ? p.unit === 'days' || p.unit === 'hours' : p.on) || undefined}><span><b>{left === undefined ? '–' : <Roll text={p.value} value={-(left ?? 0)} />}</b><small>{p.name}</small></span></span>)}
        </div>
        {left !== undefined && left > 0 && <span className="ds-hidden">{spokenLeft(left)} left</span>}
      </Fold>
      <Fold open={done}><p className="ds-countdown-over">{over}</p></Fold>
      <p className="ds-countdown-date">{date}</p>
      {more}{heard}
    </div>
  );
}
