'use client';
import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { plain } from '../shared/chart-base';
import { play } from '../shared/motion.web';
import { Tooltip } from '../tooltip/tooltip.web';
import './sparkline.css';
import { box, least, sparkOf, type SparklineProps } from './sparkline.props';

export function Sparkline({ summary, values, at, show = plain, bars = false, scale }: SparklineProps) {
  const line = useRef<SVGGElement>(null);
  const [on, setOn] = useState<number>();
  const enough = values.length >= least;
  const last = values.length - 1;
  const d = enough ? sparkOf(values, bars, scale) : undefined;
  // A new figure draws the line on by one step.
  const now = values.join();
  const had = useRef(now);
  useLayoutEffect(() => {
    if (had.current !== now && line.current) play(line.current, [{ opacity: 0.4, clipPath: `inset(-20% ${100 / last}% -20% -10%)` }, { opacity: 1, clipPath: 'inset(-20% -10% -20% -10%)' }], 'move-fast');
    had.current = now;
  }, [now, last]);
  const over = (e: PointerEvent<SVGSVGElement>) => { const r = e.currentTarget.getBoundingClientRect(); if (r.width) setOn(Math.max(0, Math.min(last, Math.round(((e.clientX - r.left) / r.width) * last)))); };
  const spot = Math.min(on ?? last, last);
  const drawing = (
    <svg className="ds-spark" viewBox={`0 0 ${box.wide} ${box.high}`} role="img" aria-label={summary} {...(at && enough ? { onPointerEnter: over, onPointerMove: over, onPointerLeave: () => setOn(undefined) } : {})}>
      {d && (bars
        ? <g ref={line}>{d.blocks.map((b, i) => <rect key={i} data-on={i === spot || undefined} x={b.x} y={b.y} width={b.wide} height={b.high} rx={1} />)}</g>
        : <><g ref={line}><path d={d.line} /></g><circle r={3.5} style={{ transform: `translate(${d.spots[spot]!.x}px, ${d.spots[spot]!.y}px)` }} /></>)}
    </svg>
  );
  return at && enough ? <Tooltip label={`${at[spot]}: ${show(values[spot]!)}`}>{drawing}</Tooltip> : drawing;
}
