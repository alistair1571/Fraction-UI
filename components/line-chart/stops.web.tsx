import { useId, useRef, useState } from 'react';
import type { Hue } from '../shared/chart-base';
import { Key, useShape, useStops, useWide } from '../shared/chart.web';
import { useHand } from '../shared/hand.web';
import { timing } from '../shared/motion.web';
import { Rewrite } from '../shared/rewrite.web';
import { useAway } from '../shared/story.web';
import { useTween } from '../shared/tween';
import { between, figureAt, sayOf, type useJourney } from './journey';
import { drawingOf, fillOf, high, rangeOf, roomFor, type LineChartProps, type Stops as Places } from './line-chart.props';

const flat = (values: (number | null)[]) => values.map((v) => v ?? NaN);
/** The line with places to stop at. It is dark up to the mark, and pale after it. */
export function Stops(props: LineChartProps & { stops: Places; show: (n: number) => string; way: ReturnType<typeof useJourney> }) {
  const { label, at, lines, show, filled, target, estimateFrom, stops, way } = props;
  const id = useId();
  const plot = useRef<HTMLDivElement>(null);
  useAway(plot, way.story);
  const { wide, type } = useWide(plot);
  const [said, setSaid] = useState('');
  const n = at.length, to = n - 1;
  const scale = rangeOf({ lines, ...(filled ? { filled } : {}), ...(target ? { target } : {}) }, 0, to);
  const [low = 0, top = 1, ...values] = useShape(plot, [scale.low, scale.high, ...lines.flatMap((l) => flat(l.values))]);
  const shown = lines.map((_, i) => values.slice(i * n, (i + 1) * n).map((v) => (Number.isFinite(v) ? v : null)));
  const room = roomFor(wide, type, scale, show, lines);
  const d = wide ? drawingOf({ wide, type, from: 0, to, at, lines, shown, low, high: top, room, estimateFrom }) : undefined;
  // Under a finger it is there at once. Otherwise it travels, along the line itself.
  const [p = 0] = useTween([way.to], () => {
    const el = plot.current;
    if (!el || way.held !== undefined || typeof requestAnimationFrame === 'undefined') return { ms: 0, curve: [0, 0, 1, 1] };
    const { ms, curve } = timing(el, 'move'), four = curve.match(/-?[\d.]+/g)?.map(Number) ?? [];
    return { ms, curve: four.length === 4 ? four as [number, number, number, number] : [0.2, 0, 0, 1] };
  });
  const choose = (i: number) => { way.go(i); setSaid(sayOf(stops[Math.max(0, Math.min(stops.length - 1, i))]!, props, show)); };
  const { box } = useStops({ count: stops.length, at: way.chosen, onAt: (i) => { if (i !== undefined) way.go(i); }, label: `${label}, places to stop at`, name: (i) => sayOf(stops[i]!, props, show) });
  const placeOf = (e: { clientX: number }) => { const r = plot.current!.getBoundingClientRect(); return Math.max(0, Math.min(to, ((e.clientX - r.left - room.left) / (d?.across || 1)) * to)); };
  const hand = useHand({ down: (e) => { if (e.pointerType === 'touch') return; way.hold(placeOf(e)); }, move: (e, h) => { if (e.pointerType !== 'touch' || Math.abs(h.dx) > 6 || way.held !== undefined) way.hold(placeOf(e)); }, up: (e, h) => { if (way.held === undefined && e.type === 'pointerup' && !h.far) { const x = placeOf(e); way.go(stops.reduce((best, s, i) => (Math.abs(s.at - x) < Math.abs(stops[best]!.at - x) ? i : best), 0)); } else way.letGo(); } });
  const now = stops[way.chosen], x = d?.x(p) ?? 0;
  const drawn = (which: 'rest' | 'done') => d && lines.map((l, i) => (
    <g key={l.name} data-hue={i + 1}>
      {filled && lines.length === 1 && which === 'done' && <path className="ds-line-fill" d={fillOf(shown[i]!, d, 0, to)} />}
      <path className="ds-line-path" d={d.paths[i]!.known} />
      {d.paths[i]!.guess && <path className="ds-line-path" data-guess d={d.paths[i]!.guess} />}
    </g>
  ));
  return <>
    {lines.length > 1 && <Key as="line" items={lines.map((l, i) => ({ name: l.name, hue: (i + 1) as Hue }))} />}
    <div ref={plot} className="ds-chart-plot ds-line" data-stops style={{ height: high }} {...box} {...hand}>
      {d && <svg viewBox={`0 0 ${wide} ${high}`} height={high} aria-hidden="true">
        <clipPath id={id}><rect x={room.left - 2} y={-4} width={Math.max(0, x - room.left + 2)} height={high} /></clipPath>
        {scale.ticks.map((v) => { const y = d.y(v); return y < room.top - 1 || y > d.floor + 1 ? null : <g key={v}><line className="ds-chart-grid" x1={room.left} x2={wide - room.right} y1={y} y2={y} /><text x={room.left - 8} y={y + 4 * type} textAnchor="end">{show(v)}</text></g>; })}
        {d.moments.map((m) => <text key={m.i} x={m.x} y={high - 4} textAnchor={m.i === to && !room.named ? 'end' : 'middle'}>{m.word}</text>)}
        <g className="ds-line-rest">{drawn('rest')}</g>
        <g clipPath={`url(#${id})`}>{drawn('done')}</g>
        {target && <><line className="ds-chart-target" x1={room.left} x2={wide - room.right} y1={d.y(target.value)} y2={d.y(target.value)} /><text data-strong x={room.left + 4} y={d.y(target.value) - 7}>{`${target.name}, ${show(target.value)}`}</text></>}
        {room.named && lines.map((l, i) => <text key={l.name} data-strong x={wide - room.right + 10} y={d.names[i]! + 4 * type}>{l.name}</text>)}
        {lines.flatMap((l, i) => stops.map((s, k) => { const v = shown[i]![s.at] ?? null; return v === null ? null : <circle key={`${l.name} ${k}`} className="ds-line-stop" data-hue={i + 1} cx={d.x(s.at)} cy={d.y(v)} r={4} />; }))}
        <line className="ds-line-stem" x1={x} x2={x} y1={room.top} y2={d.floor} />
        {lines.map((l, i) => { const v = between(shown[i]!, p); return v === null ? null : <circle key={l.name} className="ds-line-mark" data-hue={i + 1} cx={x} cy={d.y(v)} r={7} />; })}
      </svg>}
    </div>
    <div className="ds-line-stops" role="group" aria-label={`${label}, stops`}>
      {stops.map((s, i) => <button key={i} type="button" aria-pressed={i === way.chosen} onClick={() => choose(i)}>{s.title}</button>)}
    </div>
    {now && <div className="ds-line-said">
      <p className="ds-line-title"><b>{now.title}</b><span>{figureAt(props, way.held === undefined ? now.at : Math.round(way.held), show)}</span></p>
      {stops.some((s) => s.text) && <div className="ds-line-words"><Rewrite text={now.text ?? ''} />{stops.map((s, i) => <p key={i} className="ds-line-room" aria-hidden="true">{s.text}</p>)}</div>}
      {stops.some((s) => s.picture) && <div className="ds-line-words">{stops.map((s, i) => <div key={i} className="ds-line-picture" data-on={i === way.chosen || undefined} inert={i !== way.chosen}>{s.picture}</div>)}</div>}
      <span className="ds-hidden" role="status">{way.story.playing ? sayOf(now, props, show) : said}</span>
    </div>}
  </>;
}
