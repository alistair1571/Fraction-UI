'use client';
import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Beside } from '../shared/beside.web';
import { useGrow } from '../shared/motion.web';
import './tabs.css';
import type { TabsProps } from './tabs.props';

export function Tabs({ label, value, onChange, items }: TabsProps) {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const [line, setLine] = useState<{ x: number; width: number }>();
  const at = Math.max(0, items.findIndex((x) => x.value === value));
  const on = items[at];
  // The next panel comes from the side its tab is on.
  const [was, setWas] = useState<{ value: string; at: number; way?: 'on' | 'back' }>({ value, at });
  if (was.value !== value) setWas({ value, at, way: at > was.at ? 'on' : 'back' });
  const view = useRef<HTMLDivElement>(null);
  useGrow(view);
  // The line is one element that moves. Until it is measured, the chosen tab draws its own.
  useLayoutEffect(() => {
    const el = list.current!;
    const measure = () => {
      const tab = el.querySelector<HTMLElement>('[aria-selected="true"]');
      if (tab?.offsetWidth) setLine((was) => (was?.x === tab.offsetLeft && was.width === tab.offsetWidth ? was : { x: tab.offsetLeft, width: tab.offsetWidth }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    for (const tab of el.querySelectorAll('[role=tab]')) watch.observe(tab);
    return () => watch.disconnect();
  }, [value, items]);
  // Brings a chosen tab that is cut off into view, without scrolling the page.
  useLayoutEffect(() => {
    const el = list.current!;
    const tab = el.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!tab || el.scrollWidth <= el.clientWidth) return;
    const spare = (el.clientWidth - tab.offsetWidth) / 2;
    if (tab.offsetLeft < el.scrollLeft || tab.offsetLeft + tab.offsetWidth > el.scrollLeft + el.clientWidth) el.scrollLeft = tab.offsetLeft - spare;
  }, [value]);
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    const forward = getComputedStyle(e.currentTarget).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const back = forward === 'ArrowRight' ? 'ArrowLeft' : 'ArrowRight';
    const n = items.length;
    const to = { [forward]: (at + 1) % n, [back]: (at - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    list.current!.querySelectorAll<HTMLElement>('[role=tab]')[to]!.focus();
    if (to !== at) onChange(items[to]!.value);
  };
  return (
    <div className="ds-tabs">
      <div ref={list} className="ds-tabs-list" role="tablist" aria-label={label} data-ready={line ? true : undefined} onKeyDown={keys}>
        {items.map((x, i) => (
          <button key={x.value} className="ds-tab" type="button" role="tab" id={`${id}-${i}`} aria-selected={i === at} aria-controls={i === at ? `${id}-panel` : undefined} tabIndex={i === at ? 0 : -1} onClick={() => { if (i !== at) onChange(x.value); }}>
            {x.label}{x.count !== undefined && <span className="ds-tab-count">{` ${x.count}`}</span>}
          </button>
        ))}
        {line && <span className="ds-tabs-line" style={{ '--ds-x': `${line.x}px`, '--ds-width': `${line.width}px` } as CSSProperties} />}
      </div>
      <div ref={view} className="ds-tabs-view ds-beside" data-way={was.way}><Beside key={on?.value} className="ds-tabs-panel" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${at}`} tabIndex={0}>{on?.content}</Beside></div>
    </div>
  );
}
