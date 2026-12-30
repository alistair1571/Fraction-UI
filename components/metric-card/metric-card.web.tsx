'use client';
import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { Button } from '../button/button.web';
import { Glyph } from '../icon/icon.web';
import { play } from '../shared/motion.web';
import { useAnchor } from '../shared/provider.web';
import { figureIn } from '../shared/figure';
import { Roll } from '../shared/roll.web';
import './metric-card.css';
import { stateOf, usePaused, wordsOf } from './live';
import { described, pointsOf, sentence, unknown, type MetricCardProps } from './metric-card.props';

export function MetricCard(own: MetricCardProps) {
  const props = usePaused(own);
  const { label, value, change, trend, note, href, loading, live } = props;
  const id = useId();
  const anchor = useAnchor(href ?? '');
  const chart = useRef<HTMLDivElement>(null);
  const line = useRef<SVGSVGElement>(null);
  const [at, setAt] = useState<number>();
  const drawn = trend && trend.length > 1 && !loading && value !== null ? trend : undefined;
  const points = drawn ? pointsOf(drawn) : [];
  const last = points.length - 1;
  const on = at !== undefined && drawn ? drawn[Math.min(at, last)] : undefined;

  // A point that was added draws the line on by one step.
  const end = trend?.at(-1)?.label;
  const had = useRef(end);
  useLayoutEffect(() => {
    if (had.current !== undefined && end !== had.current && line.current && last > 0) play(line.current, [{ clipPath: `inset(-10% ${100 / last}% -10% 0)` }, { clipPath: 'inset(-10% 0 -10% 0)' }], 'move-slow');
    had.current = end;
  }, [end, last]);

  // The link lies over the whole card, so the card is asked where the pointer is.
  const over = (e: PointerEvent) => {
    const r = chart.current?.getBoundingClientRect();
    if (!r?.width || e.clientY < r.top || e.clientY > r.bottom) { setAt(undefined); return; }
    const part = (e.clientX - r.left) / r.width;
    setAt(Math.max(0, Math.min(last, Math.round((getComputedStyle(chart.current!).direction === 'rtl' ? 1 - part : part) * last))));
  };
  const keys = (e: KeyboardEvent) => {
    const from = at ?? last;
    const to = { ArrowLeft: from - 1, ArrowDown: from - 1, ArrowRight: from + 1, ArrowUp: from + 1, Home: 0, End: last }[e.key];
    if (e.key === 'Escape') setAt(undefined);
    if (to === undefined) return;
    e.preventDefault();
    setAt(Math.max(0, Math.min(last, to)));
  };
  const text = on?.shown ?? value ?? unknown;
  const n = on?.value ?? figureIn(text);
  const words = on ? on.label : note ?? change?.text;
  const tone = !on && !note && change?.good !== undefined && change.way !== 'same' ? (change.good ? 'positive' : 'negative') : undefined;
  return (
    <div className="ds-metric" data-pressable={href !== undefined || undefined} aria-busy={loading || undefined} {...(drawn ? { onPointerMove: over, onPointerDown: over, onPointerLeave: () => setAt(undefined), onPointerCancel: () => setAt(undefined) } : {})}>
      {href !== undefined ? <a className="ds-metric-press" {...anchor}><span className="ds-hidden">{sentence(props)}</span></a> : <p className="ds-hidden">{sentence(props)}</p>}
      <div className="ds-metric-in" aria-hidden="true">
        <span className="ds-metric-label"><span>{label}</span>{live && !loading && <span className="ds-metric-live" data-state={stateOf(live)}><i />{wordsOf(live)}</span>}</span>
        <span className="ds-metric-figure" data-old={live && stateOf(live) === 'cut' ? true : undefined} style={{ '--ds-letters': text.length } as CSSProperties}>
          {loading ? <i className="ds-metric-wait" /> : <span>{n === null || value === null ? text : <Roll text={text} value={n} />}</span>}
        </span>
        {loading ? <span className="ds-metric-change">&nbsp;</span> : words && <span className="ds-metric-change" data-tone={tone}>{!on && !note && change && change.way !== 'same' && <span className="ds-metric-way" data-way={change.way}><Glyph name="send" size="sm" /></span>}{words}</span>}
      </div>
      {drawn && (
        <div ref={chart} className="ds-metric-trend" role="slider" tabIndex={0} aria-label={`${label}, over time`} aria-describedby={`${id}-trend`} aria-valuemin={1} aria-valuemax={last + 1} aria-valuenow={(at ?? last) + 1} aria-valuetext={`${(on ?? drawn[last]!).label}, ${(on ?? drawn[last]!).shown}`} onKeyDown={keys} onBlur={() => setAt(undefined)}>
          <span className="ds-hidden" id={`${id}-trend`}>{described(drawn)}</span>
          <svg ref={line} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={points.map((p, i) => `${i ? 'L' : 'M'}${(p.x * 100).toFixed(2)} ${(p.y * 100).toFixed(2)}`).join('')} vectorEffect="non-scaling-stroke" /></svg>
          {/* As big as the line, so it can be moved by a part of it. */}
          <span className="ds-metric-dot" data-on={on ? true : undefined} style={{ transform: `translate(${points[at ?? last]!.x * 100}%, ${points[at ?? last]!.y * 100}%)` }} />
        </div>
      )}
      {live && !loading && <div className="ds-metric-pause"><Button label={live.paused ? 'Carry on' : 'Pause'} about={label} variant="secondary" size="sm" onPress={() => live.onPause(!live.paused)} /></div>}
    </div>
  );
}
