'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { Glyph } from '../icon/icon.web';
import { arcPath, plain } from '../shared/chart-base';
import { useSoft, vars } from '../shared/chart.web';
import { figureIn } from '../shared/figure';
import { Roll } from '../shared/roll.web';
import './gauge.css';
import { box, radius, readingOf, turn, type GaugeProps } from './gauge.props';

export function Gauge(props: GaugeProps) {
  const { label, value, min, max, says, show = plain, line, empty = 'Not known' } = props;
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const { state, at, from, to } = readingOf(props);
  const amount = value === null ? '–' : show(value);
  const n = value === null ? null : figureIn(amount);
  const words = value === null ? empty : says;
  useSoft(root, `${value}`);
  // Said once, as it crosses out of the range. Small changes are not.
  const [said, setSaid] = useState('');
  const was = useRef(state);
  useEffect(() => { if (was.current !== state) setSaid(state === 'caution' || state === 'negative' ? `${label}: ${amount}, ${words}` : ''); was.current = state; }, [state, label, amount, words]);
  const bad = state === 'caution' || state === 'negative';
  const figure = <span className="ds-gauge-figure">{n === null ? amount : <Roll text={amount} value={n} />}</span>;
  const says2 = <span className="ds-gauge-says">{bad && <Glyph name="warning" size="sm" />}{words}</span>;
  const meter = value === null
    ? { role: 'img', 'aria-label': `${label}: ${empty}` }
    : { role: 'meter', 'aria-labelledby': `${id}-name`, 'aria-valuenow': Math.max(min, Math.min(max, value)), 'aria-valuemin': min, 'aria-valuemax': max, 'aria-valuetext': `${amount}, ${says}, between ${show(min)} and ${show(max)}` };
  return (
    <div ref={root} className="ds-gauge" data-line={line || undefined} data-state={state} style={vars({ '--ds-at': at, '--ds-from': from, '--ds-to': to })}>
      <span className="ds-gauge-name" id={`${id}-name`}>{label}</span>
      {line ? <>
        {figure}
        <div className="ds-gauge-track" {...meter}><i className="ds-gauge-good" />{value !== null && <i className="ds-gauge-dot" />}</div>
        {says2}
      </> : (
        <div className="ds-gauge-dial" {...meter}>
          <svg viewBox={`0 0 ${box} ${box}`} aria-hidden="true"><path d={arcPath(box / 2, radius, turn(0) + 1, turn(1) + 1)} /><path className="ds-gauge-right" d={arcPath(box / 2, radius, turn(from) + 1, turn(to) + 1)} /></svg>
          {value !== null && <div className="ds-gauge-hand"><i className="ds-gauge-dot" /></div>}
          <div className="ds-gauge-middle" aria-hidden="true">{figure}{says2}</div>
          <div className="ds-gauge-ends" aria-hidden="true"><span>{show(min)}</span><span>{show(max)}</span></div>
        </div>
      )}
      <span className="ds-hidden" role="status">{said}</span>
    </div>
  );
}
