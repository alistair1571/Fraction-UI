'use client';
import { useRef, useState } from 'react';
import { plain } from '../shared/chart-base';
import { ChartBox, Key, useSoft, useStops } from '../shared/chart.web';
import './split-bar.css';
import { piecesOf, type SplitBarProps } from './split-bar.props';

function Bar({ label, parts, of, show, tall }: Pick<SplitBarProps, 'label' | 'parts' | 'of' | 'tall'> & { show: (n: number) => string }) {
  const bar = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState<number>();
  const { pieces, left } = piecesOf(parts, of);
  useSoft(bar, pieces.map((p) => p.value).join());
  const { box } = useStops({ count: pieces.length, at: on, onAt: setOn, label, start: 0, name: (i) => `${pieces[i]!.name}: ${show(pieces[i]!.value)}, ${pieces[i]!.share}` });
  const dim = (i: number) => (on !== undefined && on !== i) || undefined;
  return <>
    <div className="ds-splitbar-around" {...box} onPointerLeave={() => setOn(undefined)}>
      <div ref={bar} className="ds-splitbar" data-tall={tall || undefined}>
        {pieces.map((p, i) => (
          <span key={p.name} className="ds-splitbar-part" data-hue={p.hue} data-none={p.value ? undefined : true} data-dim={dim(i)} style={{ flexGrow: p.value }} onPointerEnter={() => setOn(i)} onPointerDown={() => setOn(i)}>
            {tall && <span className="ds-splitbar-share" aria-hidden="true">{p.share}</span>}
          </span>
        ))}
        {of !== undefined && <span className="ds-splitbar-part" data-left data-none={left ? undefined : true} style={{ flexGrow: left }} />}
      </div>
    </div>
    <Key items={pieces.map((p) => ({ name: p.name, hue: p.hue, shown: show(p.value) }))} on={on} onPoint={setOn} />
  </>;
}

export function SplitBar({ label, summary, parts, of, show = plain, tall, loading }: SplitBarProps) {
  const { pieces, left } = piecesOf(parts, of);
  return (
    <ChartBox label={label} summary={summary} none={!pieces.length} high={tall ? 28 : 4} {...(loading ? { loading } : {})}
      figures={() => ({ heads: ['', 'Amount', 'Share'], rows: [...pieces.map((p) => [p.name, show(p.value), p.share]), ...(of !== undefined && left ? [['Left', show(left), `${100 - Math.round((100 * (of - left)) / of)}%`]] : [])] })}>
      <Bar label={label} parts={parts} show={show} {...(of === undefined ? {} : { of })} {...(tall ? { tall } : {})} />
    </ChartBox>
  );
}
