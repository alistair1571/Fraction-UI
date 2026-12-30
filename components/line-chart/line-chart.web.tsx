'use client';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { notKnown, plain, type Hue, type Scale } from '../shared/chart-base';
import { ChartBox, Key, Tip, useShape, useStops, useWide } from '../shared/chart.web';
import { useMoved } from '../shared/motion.web';
import { SegmentedControl } from '../segmented-control/segmented-control.web';
import { Play } from '../shared/story.web';
import { sinceOf, useBend, useSpan } from './bend';
import { useJourney } from './journey';
import './line-chart.css';
import { bentOf, brushHigh, dragged, drawingOf, fillOf, guessed, high, nameOf, rangeOf, roomFor, smallPath, type LineChartProps } from './line-chart.props';
import { Stops } from './stops.web';

const flat = (values: (number | null)[]) => values.map((v) => v ?? NaN);

function Lines(props: LineChartProps & { show: (n: number) => string }) {
  const { label, at, lines, show, filled, target, estimateFrom, picked } = props;
  const id = useId();
  const plot = useRef<HTMLDivElement>(null);
  const { wide, type } = useWide(plot);
  const [off, setOff] = useState<string[]>([]);
  const [on, setOn] = useState<number>();
  const [lit, setLit] = useState<number>();
  const n = at.length;
  const from = picked ? Math.max(0, picked[0]) : 0, to = picked ? Math.min(n - 1, picked[1]) : n - 1;
  const left = lines.map((l, i) => ({ ...l, hue: (i + 1) as Hue })).filter((l) => !off.includes(l.name));
  const scale = rangeOf({ lines: left, ...(filled ? { filled } : {}), ...(target ? { target } : {}) }, from, to);
  const how = props.spans ? 'moveSlow' : 'move';
  const [low = 0, top = 1] = useShape(plot, [scale.low, scale.high], how);
  const values = useShape(plot, lines.flatMap((l) => flat(l.values)), how);
  const bend = useBend(n, lines.map((l) => l.values), (to) => useShape(plot, to, how));
  const changed = useMoved(n), since = sinceOf(props);
  const shown = left.map((l) => { const k = (l.hue - 1) * n; return values.slice(k, k + n).map((v) => (Number.isFinite(v) ? v : null)); });
  const room = roomFor(wide, type, scale, show, lines);
  const { box } = useStops({ count: to - from + 1, at: on === undefined ? undefined : on - from, onAt: (i) => setOn(i === undefined ? undefined : i + from), label, name: (i) => nameOf(i + from, { at, lines: left, ...(estimateFrom === undefined ? {} : { estimateFrom }) }, show) });
  const d = wide ? drawingOf({ wide, type, from, to, at, lines: left, shown, low, high: top, room, estimateFrom }) : undefined;
  const over = (e: PointerEvent<HTMLDivElement>) => { if (!d) return; const part = (e.clientX - e.currentTarget.getBoundingClientRect().left - room.left) / d.across; setOn(Math.max(from, Math.min(to, Math.round(from + part * (to - from))))); };
  const here = on !== undefined && on >= from && on <= to ? on : undefined;
  const last = useRef(to);
  if (here !== undefined) last.current = here;
  const spot = Math.min(last.current, n - 1);
  const toggle = (i: number) => setOff((was) => { const name = lines[i]!.name; return was.includes(name) ? was.filter((x) => x !== name) : was.length < lines.length - 1 ? [...was, name] : was; });
  return <>
    {lines.length > 1 && <Key as="line" items={lines.map((l, i) => ({ name: l.name, hue: (i + 1) as Hue, off: off.includes(l.name) }))} onPoint={setLit} onToggle={toggle} />}
    <div ref={plot} className="ds-chart-plot ds-line" style={{ height: high }} {...box} onPointerMove={over} onPointerDown={over} onPointerLeave={() => setOn(undefined)} onPointerCancel={() => setOn(undefined)}>
      {d && <>
        <svg viewBox={`0 0 ${wide} ${high}`} height={high} aria-hidden="true">
          <clipPath id={id}><rect x={room.left - 2} y={-4} width={d.across + 4} height={high} /></clipPath>
          {scale.ticks.map((v) => { const y = d.y(v); return y < room.top - 1 || y > d.floor + 1 ? null : <g key={v}><line className="ds-chart-grid" x1={room.left} x2={wide - room.right} y1={y} y2={y} /><text x={room.left - 8} y={y + 4 * type} textAnchor="end">{show(v)}</text></g>; })}
          <g key={n} className="ds-line-moments" data-moved={changed || undefined}>{d.moments.map((m) => <text key={m.i} x={m.x} y={high - 4} textAnchor={m.i === to && !room.named ? 'end' : 'middle'}>{m.word}</text>)}</g>
          {since && <text x={room.left + 4} y={room.top + 12 * type}>{since}</text>}
          <g clipPath={`url(#${id})`}>
            {left.map((l, i) => (
              <g key={l.name} className="ds-line-one" data-hue={l.hue} data-dim={lit !== undefined && l.hue !== lit + 1 && !off.includes(lines[lit]!.name) ? true : undefined}>
                {filled && lines.length === 1 && <path className="ds-line-fill" d={bend ? `${bentOf(bend[l.hue - 1]!, d, room.left)}V${d.base}H${room.left}Z` : fillOf(shown[i]!, d, from, to)} />}
                <path className="ds-line-path" d={bend ? bentOf(bend[l.hue - 1]!, d, room.left) : d.paths[i]!.known} />
                {!bend && d.paths[i]!.guess && <path className="ds-line-path" data-guess d={d.paths[i]!.guess} />}
              </g>
            ))}
          </g>
          {target && <><line className="ds-chart-target" x1={room.left} x2={wide - room.right} y1={d.y(target.value)} y2={d.y(target.value)} /><text data-strong x={room.left + 4} y={d.y(target.value) - 7}>{`${target.name}, ${show(target.value)}`}</text></>}
          {room.named && left.map((l, i) => <text key={l.name} data-strong x={wide - room.right + 10} y={d.names[i]! + 4 * type}>{l.name}</text>)}
        </svg>
        <i className="ds-line-cross" data-on={here !== undefined || undefined} style={{ height: d.floor, transform: `translateX(${d.x(spot)}px)` }} />
        {left.map((l) => { const v = l.values[spot] ?? null; return <i key={l.name} className="ds-line-dot" data-hue={l.hue} data-on={(here !== undefined && v !== null) || undefined} style={{ transform: `translate(${d.x(spot)}px, ${d.y(v ?? low)}px)` }} />; })}
        <Tip x={d.x(spot)} y={0} on={here !== undefined}>
          <span>{at[spot]}{guessed(spot, estimateFrom) && ', estimate'}</span>
          {left.map((l) => <span key={l.name} data-hue={l.hue}>{lines.length > 1 && <i className="ds-chart-mark" data-as="line" />}<b>{l.values[spot] === null || l.values[spot] === undefined ? notKnown : show(l.values[spot])}</b>{lines.length > 1 && l.name}</span>)}
        </Tip>
      </>}
    </div>
  </>;
}

/** The whole line, with a frame over the part that is shown large. */
function Brush({ at, lines, picked, onPick }: { at: string[]; lines: LineChartProps['lines']; picked: [number, number]; onPick: ((p: [number, number]) => void) | undefined }) {
  const strip = useRef<HTMLDivElement>(null);
  const pull = useRef<{ which: 'from' | 'to' | 'both'; x: number; start: [number, number] }>(undefined);
  const last = at.length - 1;
  const now: [number, number] = [Math.max(0, picked[0]), Math.min(last, picked[1])];
  const set = (next: [number, number]) => { if (next[0] !== now[0] || next[1] !== now[1]) onPick?.(next); };
  const down = (which: 'from' | 'to' | 'both') => (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pull.current = { which, x: e.clientX, start: now };
  };
  const move = (e: PointerEvent) => { const p = pull.current; if (p) set(dragged(p.start, p.which, Math.round(((e.clientX - p.x) / strip.current!.clientWidth) * last), last)); };
  const up = () => { pull.current = undefined; };
  const step = Math.max(1, Math.round(last / 52));
  const keys = (which: 'from' | 'to') => (e: KeyboardEvent) => {
    const by = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step, PageDown: -step * 4, PageUp: step * 4, Home: -last, End: last }[e.key];
    if (by === undefined) return;
    e.preventDefault();
    set(dragged(now, which, by, last));
  };
  const share = (i: number) => `${(i / last) * 100}%`;
  const handle = (which: 'from' | 'to', i: 0 | 1) => (
    <span className="ds-line-handle" data-which={which} role="slider" tabIndex={0} aria-label={which === 'from' ? 'First shown' : 'Last shown'} aria-valuemin={0} aria-valuemax={last} aria-valuenow={now[i]} aria-valuetext={at[now[i]]}
      onKeyDown={keys(which)} onPointerDown={down(which)} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
  );
  return (
    <div ref={strip} className="ds-line-brush" style={{ height: brushHigh }}>
      <svg viewBox={`0 0 1000 ${brushHigh}`} preserveAspectRatio="none" aria-hidden="true">{lines.map((l) => <path key={l.name} d={smallPath(l.values)} vectorEffect="non-scaling-stroke" />)}</svg>
      <div className="ds-line-frame" style={{ left: share(now[0]), width: share(now[1] - now[0]) }} onPointerDown={down('both')} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {handle('from', 0)}{handle('to', 1)}
      </div>
    </div>
  );
}

/** The scale stays where it was when a span has nothing in it. */
function Bare({ scale, show }: { scale: Scale | undefined; show: (n: number) => string }) {
  const box = useRef<HTMLDivElement>(null);
  const { wide, type } = useWide(box);
  const ticks = scale?.ticks ?? [0, 1, 2, 3], low = scale?.low ?? 0, top = scale?.high ?? 3;
  const room = roomFor(wide, type, { low, high: top, ticks }, scale ? show : () => '', []);
  const y = (v: number) => room.top + (1 - (v - low) / (top - low || 1)) * (high - room.top - room.bottom);
  return <div ref={box} className="ds-chart-plot" aria-hidden="true">{wide > 0 && <svg viewBox={`0 0 ${wide} ${high}`} height={high}>{ticks.map((v) => <g key={v}><line className="ds-chart-grid" x1={room.left} x2={wide - room.right} y1={y(v)} y2={y(v)} />{scale && <text x={room.left - 8} y={y(v) + 4 * type} textAnchor="end">{show(v)}</text>}</g>)}</svg>}</div>;
}

export function LineChart(props: LineChartProps) {
  const { label, summary, at, lines, show = plain, picked, onPick, stops = [], spans, span, loading, empty } = props;
  const way = useJourney(stops), stopping = stops.length > 0 && !picked;
  const none = at.length < 2 || !lines.some((l) => l.values.some((v) => v !== null));
  const { value, muted, choose } = useSpan(props);
  const choosing = !!spans && spans.length > 1 && !picked;
  // The sentence is about the span that shows, so it is read again for a new one.
  const [said, setSaid] = useState('');
  const last = useRef(span);
  useEffect(() => { if (muted || last.current === span) return; last.current = span; setSaid(summary); }, [span, muted, summary]);
  const scale = useRef<Scale>(undefined);
  if (!none) scale.current = rangeOf({ lines, ...(props.filled ? { filled: true } : {}), ...(props.target ? { target: props.target } : {}) }, 0, at.length - 1);
  return (
    <ChartBox {...(choosing ? { control: <><SegmentedControl label="How far back" size="sm" value={value} onChange={choose} options={spans.map((s) => ({ value: s.id, label: s.label }))} /><span className="ds-hidden" role="status">{said}</span></>, muted, bare: <Bare scale={scale.current} show={show} /> } : {})} {...(stopping ? { beside: <Play story={way.story} label={label} /> } : {})} label={label} summary={summary} none={none} high={high} {...(loading ? { loading } : {})} {...(empty === undefined ? {} : { empty })}
      figures={() => ({ heads: ['', ...lines.map((l) => l.name)], rows: at.map((a, i) => [guessed(i, props.estimateFrom) ? `${a}, estimate` : a, ...lines.map((l) => (l.values[i] === null || l.values[i] === undefined ? notKnown : show(l.values[i])))]) })}>
      {stopping ? <Stops {...props} stops={stops} show={show} way={way} /> : <Lines {...props} show={show} />}
      {picked && <Brush at={at} lines={lines} picked={picked} onPick={onPick} />}
    </ChartBox>
  );
}
