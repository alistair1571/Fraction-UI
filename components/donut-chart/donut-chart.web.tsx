'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import { arcPath, plain, share, sum } from '../shared/chart-base';
import { ChartBox, useShape, useStops } from '../shared/chart.web';
import { figureIn } from '../shared/figure';
import { play, useMoved } from '../shared/motion.web';
import { Roll } from '../shared/roll.web';
import './donut-chart.css';
import { box as size, gap, radius, slicesOf, type DonutChartProps, type Slice } from './donut-chart.props';

function Ring({ label, slices, total, show, onPress }: { label: string; slices: Slice[]; total: string; show: (n: number) => string; onPress: ((name: string) => void) | undefined }) {
  const root = useRef<HTMLDivElement>(null);
  const middle = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState<number>();
  // By name, so that a part that changes place turns there. Each starts and ends where its neighbours do.
  const names = slices.map((s) => s.name).sort();
  const ends = useShape(root, names.flatMap((n) => { const s = slices.find((x) => x.name === n)!; return [s.from, s.to]; }));
  const { box, stop } = useStops({ count: slices.length, at: on, onAt: setOn, label, start: 0, name: (i) => { const s = slices[i]!; return `${s.name}: ${show(s.value)}, ${s.share}`; }, onPress: onPress ? (i) => { if (!slices[i]!.rest) onPress(slices[i]!.name); } : undefined });
  const all = sum(slices.map((s) => s.value));
  const here = on === undefined ? undefined : slices[on];
  const moved = useMoved(here?.name);
  useLayoutEffect(() => { if (moved && middle.current) play(middle.current, [{ opacity: 0 }, { opacity: 1 }], 'effect-fast'); }, [here?.name, moved]);
  const amount = show(here?.value ?? all);
  const n = figureIn(amount);
  const { role, tabIndex, ...said } = box as typeof box & { tabIndex?: number };
  return (
    <div ref={root} className="ds-donut" {...(onPress ? { role } : {})} {...(onPress ? said : { onKeyDown: said.onKeyDown, onBlur: said.onBlur })} onPointerLeave={() => setOn(undefined)}>
      <div className="ds-donut-ring" {...(onPress ? { 'aria-hidden': true } : { ...said, role, tabIndex, onKeyDown: undefined, onBlur: undefined })}>
        <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
          {slices.map((s, i) => {
            const k = names.indexOf(s.name) * 2, from = ends[k] ?? s.from, to = ends[k + 1] ?? s.to;
            const inset = slices.length > 1 ? Math.min(gap / 2, (to - from) / 3) : 0;
            return <path key={s.name} data-hue={s.hue} data-on={on === i || undefined} data-dim={(on !== undefined && on !== i) || undefined} d={to > from ? arcPath(size / 2, radius, from + inset, to - inset) : ''} onPointerEnter={() => setOn(i)} onPointerDown={() => setOn(i)} />;
          })}
        </svg>
        <div ref={middle} className="ds-donut-middle" aria-hidden="true"><span className="ds-donut-figure">{n === null || here || moved ? amount : <Roll text={amount} value={n} />}</span><span className="ds-donut-of">{here ? `${here.name}, ${here.share}` : total}</span></div>
      </div>
      <ul className="ds-donut-key" role="list">
        {slices.map((s, i) => {
          const inside = <><i className="ds-chart-mark" /><span>{s.name}</span>{' '}<b>{show(s.value)}</b>{' '}<small>{s.share}</small></>;
          const one = { className: 'ds-donut-one', 'data-hue': s.hue, 'data-dim': (on !== undefined && on !== i) || undefined, onPointerEnter: () => setOn(i) };
          return <li key={s.name}>{onPress ? <button {...one} {...stop(i)} aria-disabled={s.rest || undefined}>{inside}</button> : <div {...one}>{inside}</div>}</li>;
        })}
      </ul>
    </div>
  );
}

export function DonutChart({ label, summary, parts, total, show = plain, onPress, loading, empty }: DonutChartProps) {
  const slices = slicesOf(parts);
  return (
    <ChartBox label={label} summary={summary} none={!slices.length} high={size} {...(loading ? { loading } : {})} {...(empty === undefined ? {} : { empty })}
      figures={() => ({ heads: ['', 'Amount', 'Share'], rows: [...[...parts].sort((a, b) => b.value - a.value).map((p) => [p.name, show(p.value), slices.find((s) => s.name === p.name)?.share ?? share(p.value, sum(parts.map((x) => x.value)))]), [total, show(sum(parts.map((p) => p.value))), '100%']] })}>
      <Ring label={label} slices={slices} total={total} show={show} onPress={onPress} />
    </ChartBox>
  );
}
