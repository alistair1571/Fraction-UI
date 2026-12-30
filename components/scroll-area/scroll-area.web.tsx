'use client';
import { useEffect, useRef, useState } from 'react';
import './scroll-area.css';
import type { ScrollAreaProps } from './scroll-area.props';

export function ScrollArea({ label, children, direction = 'vertical', height = 'half' }: ScrollAreaProps) {
  const area = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState({ before: false, after: false });
  const down = direction === 'vertical';
  const look = () => {
    const el = area.current!;
    const [at, room, all] = down ? [el.scrollTop, el.clientHeight, el.scrollHeight] : [Math.abs(el.scrollLeft), el.clientWidth, el.scrollWidth];
    const next = { before: at > 0, after: at + room < all - 1 };
    setHidden((was) => (was.before === next.before && was.after === next.after ? was : next));
  };
  useEffect(() => {
    look();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(look);
    watch.observe(area.current!);
    watch.observe(inner.current!);
    return () => watch.disconnect();
  }, [down]);
  const scrolls = hidden.before || hidden.after;
  return (
    <div className="ds-scroll" data-direction={direction} data-height={down ? height : undefined} data-before={hidden.before || undefined} data-after={hidden.after || undefined}>
      <div ref={area} className="ds-scroll-area" onScroll={look} {...(scrolls ? { role: 'region', 'aria-label': label, tabIndex: 0 } : {})}><div ref={inner} className="ds-scroll-in">{children}</div></div>
    </div>
  );
}
