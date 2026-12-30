'use client';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { plain, type Hue } from '../shared/chart-base';
import { ChartBox, Key, Tip, useShape, useSoft, useStops, useWide, vars } from '../shared/chart.web';
import { SegmentedControl } from '../segmented-control/segmented-control.web';
import { play, useMoves } from '../shared/motion.web';
import './bar-chart.css';
import { columnsOf, high, liesDown, nameOf, noneOf, rangeOf, switches, totalAt, ways, type BarChartProps } from './bar-chart.props';

type Drawn = BarChartProps & { show: (n: number) => string };
const hueOf = (j: number, i: number, mark: number | undefined): Hue => (mark !== undefined && mark !== i ? 0 : ((j + 1) as Hue));

function Columns(props: Drawn & { wide: number; type: number }) {
  const { label, at, bars, show, stacked = false, mark, target, onPress, amounts, wide, type } = props;
  const plot = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState<number>();
  const scale = rangeOf(props);
  const [low = 0, top = 1, together = 0, ...values] = useShape(plot, [scale.low, scale.high, stacked ? 1 : 0, ...bars.flatMap((b) => at.map((_, i) => b.values[i] ?? 0))], props.onStacked ? 'moveSlow' : 'move');
  const { box, stop } = useStops({ count: at.length, at: on, onAt: setOn, label, name: (i) => nameOf(i, props, show), onPress });
  const d = wide ? columnsOf({ wide, type, at, sets: bars.length, values, low, high: top, scale, show, together, mark, all: amounts === 'all' }) : undefined;
  const over = (e: PointerEvent<HTMLDivElement>) => { if (!d) return; const i = Math.floor((e.clientX - e.currentTarget.getBoundingClientRect().left - d.left) / d.slot); setOn(i >= 0 && i < at.length ? i : undefined); };
  const last = useRef(0);
  if (on !== undefined && on < at.length) last.current = on;
  const spot = Math.min(last.current, at.length - 1);
  return (
    <div ref={plot} className="ds-chart-plot" style={{ height: high }} {...box} onPointerMove={over} onPointerDown={over} onPointerLeave={() => setOn(undefined)} onPointerCancel={() => setOn(undefined)}>
      {d && <>
        <svg viewBox={`0 0 ${wide} ${high}`} height={high} aria-hidden="true">
          {scale.ticks.map((v) => <g key={v}><line className="ds-chart-grid" data-zero={v === 0 || undefined} x1={d.left} x2={wide} y1={d.y(v)} y2={d.y(v)} /><text x={d.left - 8} y={d.y(v) + 4 * type} textAnchor="end">{show(v)}</text></g>)}
          {d.groups.map((g, i) => (
            <g key={i}>
              {g.word && <text x={g.middle} y={high - 4} textAnchor="middle">{g.word}</text>}
              <g className="ds-bar" data-dim={(on !== undefined && on !== i) || undefined}>{g.bars.map((b, j) => <path key={j} data-hue={hueOf(j, i, mark)} d={b.d} />)}</g>
            </g>
          ))}
          {target && <><line className="ds-chart-target" x1={d.left} x2={wide} y1={d.y(target.value)} y2={d.y(target.value)} /><text data-strong x={d.left + 4} y={d.y(target.value) - 7}>{`${target.name}, ${show(target.value)}`}</text></>}
          {on === undefined && d.said.map((i) => { const g = d.groups[i]!; return <text key={i} data-strong x={d.saidAt(i)} y={g.total < 0 ? g.foot + 14 * type : g.tip - 6} textAnchor="middle">{show(g.total)}</text>; })}
          {on === undefined && d.every.map((e) => <text key={e.key} className={e.hue ? 'ds-bar-in' : undefined} data-hue={e.hue} data-strong={e.hue ? undefined : true} x={e.x} y={e.y} textAnchor="middle">{e.words}</text>)}
        </svg>
        {onPress && at.map((_, i) => <button key={i} className="ds-bar-hit" style={{ left: d.left + d.slot * i, width: d.slot }} {...stop(i)} />)}
        <Tip x={d.groups[spot]!.middle + 4} y={0} on={on !== undefined}>
          <span>{at[spot]}</span>
          {bars.map((b, j) => <span key={b.name} data-hue={hueOf(j, spot, mark)}>{bars.length > 1 && <i className="ds-chart-mark" />}<b>{show(b.values[spot] ?? 0)}</b>{bars.length > 1 && b.name}</span>)}
          {stacked && bars.length > 1 && <span><b>{show(totalAt(bars, spot))}</b>in all</span>}
        </Tip>
      </>}
    </div>
  );
}

/** Lying down there is room for whole names, and every amount is written, so there is no scale. */
function Rows({ label, at, bars, show, stacked, mark, target, onPress }: Omit<Drawn, 'summary'>) {
  const list = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState<number>();
  useMoves(list, { way: 'none' });
  // Lying down, the two are different rows, so one fades into the other.
  const was = useRef(stacked);
  useEffect(() => { if (was.current === stacked) return; was.current = stacked; play(list.current!, [{ opacity: 0 }, { opacity: 1 }], 'effect'); }, [stacked]);
  useSoft(list, bars.map((b) => b.values.join()).join());
  const ends = stacked ? at.map((_, i) => totalAt(bars, i)) : bars.flatMap((b) => b.values);
  const low = Math.min(0, ...ends, target?.value ?? 0), top = Math.max(0, ...ends, target?.value ?? 0);
  const part = (v: number) => (v / (top - low || 1)) * 100;
  const zero = part(-low);
  const { box, stop } = useStops({ count: at.length, at: on, onAt: setOn, label, start: 0, name: (i) => nameOf(i, { at, bars, ...(stacked ? { stacked } : {}) }, show), onPress });
  const goal = target ? <i className="ds-bar-goal-line" style={{ left: `${zero + part(target.value)}%` }} /> : null;
  const widest = Math.max(...ends.map((v) => show(v).length));
  return (
    <div ref={list} className="ds-chart-plot ds-bar-rows" style={vars({ '--ds-end': `${widest * 0.62}em` })} {...box} onPointerLeave={() => setOn(undefined)}>
      {at.map((name, i) => {
        const inside = <>
          <span className="ds-bar-name">{name}</span>{' '}
          <span className="ds-bar-tracks">
            {stacked
              ? <span className="ds-bar-track"><span className="ds-bar-parts" style={{ width: `${part(totalAt(bars, i))}%` }}>{bars.map((b, j) => (b.values[i] ? <i key={b.name} data-hue={hueOf(j, i, mark)} style={{ flexGrow: b.values[i] }} /> : null))}</span><b style={{ left: `${part(totalAt(bars, i))}%` }}>{show(totalAt(bars, i))}</b>{goal}</span>
              : bars.map((b, j) => { const v = b.values[i] ?? 0; return <span key={b.name} className="ds-bar-track"><i className="ds-bar-lying" data-below={v < 0 || undefined} data-hue={hueOf(j, i, mark)} style={{ left: `${zero + Math.min(0, part(v))}%`, width: `${Math.abs(part(v))}%` }} /><b style={{ left: `${zero + Math.max(0, part(v))}%` }}>{show(v)}</b>{goal}</span>; })}
          </span>
        </>;
        const one = { className: 'ds-bar-row', 'data-dim': (on !== undefined && on !== i) || undefined, 'data-on': on === i || undefined, onPointerEnter: () => setOn(i) };
        return onPress ? <button key={name} {...one} {...stop(i)}>{inside}</button> : <div key={name} {...one}>{inside}</div>;
      })}
      {target && <span className="ds-bar-goal" aria-hidden="true">{`${target.name}, ${show(target.value)}`}</span>}
    </div>
  );
}

function Bars(props: Drawn) {
  const around = useRef<HTMLDivElement>(null);
  const { wide, type } = useWide(around);
  const { bars, at, show, label, stacked, mark, target, onPress } = props;
  return <>
    {bars.length > 1 && <Key items={bars.map((b, j) => ({ name: b.name, hue: (j + 1) as Hue }))} />}
    <div ref={around} className="ds-bar-around">
      {liesDown(props, wide) ? <Rows {...{ label, at, bars, show }} {...(stacked ? { stacked } : {})} {...(mark === undefined ? {} : { mark })} {...(target ? { target } : {})} {...(onPress ? { onPress } : {})} /> : <Columns {...props} wide={wide} type={type} />}
    </div>
  </>;
}

/** The names and the line at zero stay when nothing has come in yet. */
function Bare({ at }: { at: string[] }) {
  const box = useRef<HTMLDivElement>(null);
  const { wide, type } = useWide(box);
  const d = wide ? columnsOf({ wide, type, at, sets: 1, values: [], low: 0, high: 1, scale: { low: 0, high: 1, ticks: [0] }, show: () => '', together: 0, mark: undefined }) : undefined;
  return <div ref={box} className="ds-chart-plot" aria-hidden="true">{d && <svg viewBox={`0 0 ${wide} ${high}`} height={high}><line className="ds-chart-grid" data-zero x1={0} x2={wide} y1={d.y(0)} y2={d.y(0)} />{d.groups.map((g, i) => (g.word ? <text key={i} x={g.middle} y={high - 4} textAnchor="middle">{g.word}</text> : null))}</svg>}</div>;
}

export function BarChart(props: BarChartProps) {
  const { label, summary, at, bars, show = plain, loading, empty, rows } = props;
  return (
    <ChartBox {...(switches(props) ? { control: <SegmentedControl label="How the bars stand" size="sm" value={props.stacked ? 'together' : 'side'} onChange={(v) => props.onStacked!(v === 'together')} options={ways} /> } : {})} {...(at.length ? { bare: <Bare at={at} /> } : {})} label={label} summary={summary} none={noneOf(props)} high={rows && at.length ? Math.max(120, at.length * 32) : high} {...(loading ? { loading } : {})} {...(empty === undefined ? {} : { empty })}
      figures={() => ({ heads: ['', ...bars.map((b) => b.name), ...(props.stacked && bars.length > 1 ? ['In all'] : [])], rows: at.map((a, i) => [a, ...bars.map((b) => show(b.values[i] ?? 0)), ...(props.stacked && bars.length > 1 ? [show(totalAt(bars, i))] : [])]) })}>
      <Bars {...props} show={show} />
    </ChartBox>
  );
}
