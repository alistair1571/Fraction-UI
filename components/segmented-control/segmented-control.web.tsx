'use client';
import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Glyph } from '../icon/icon.web';
import { Untipped } from '../shared/tipped';
import { Tooltip } from '../tooltip/tooltip.web';
import './segmented-control.css';
import type { SegmentedControlProps } from './segmented-control.props';

export { useAppearance } from './use-appearance.web';

export function SegmentedControl({ label, value, onChange, options, size = 'md', fullWidth, labels = 'all' }: SegmentedControlProps) {
  const name = useId();
  const ref = useRef<HTMLDivElement>(null);
  // Only the chosen one shows its word. There has to be an icon for the rest.
  const few = labels === 'chosen' && options.every((o) => o.icon);
  if (labels === 'chosen' && !few) console.error('SegmentedControl needs an icon on every option to show only the chosen word.');
  const at = Math.max(0, options.findIndex((o) => o.value === value));
  const [word, setWord] = useState<number>();
  const [tile, setTile] = useState<{ x: number; width: number }>();
  // The tile is one element that moves. Until it is measured, the selected part draws its own.
  useLayoutEffect(() => {
    const measure = () => {
      if (few) { setWord(Math.ceil(Math.max(...[...ref.current!.querySelectorAll<HTMLElement>('.ds-segment-word > span')].map((x) => x.offsetWidth)))); return; }
      const on = ref.current?.querySelector<HTMLElement>('[data-on]');
      if (on?.offsetWidth) setTile((was) => (was?.x === on.offsetLeft && was.width === on.offsetWidth ? was : { x: on.offsetLeft, width: on.offsetWidth }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(ref.current!);
    // The words change width when the font arrives.
    for (const x of ref.current!.querySelectorAll(few ? '.ds-segment-word > span' : '.ds-segment')) watch.observe(x);
    return () => watch.disconnect();
  }, [value, options, size, fullWidth, few]);
  return (
    <div ref={ref} className="ds-segments" role="radiogroup" aria-label={label} data-size={size} data-full={fullWidth || undefined} data-ready={tile || (few && word) ? true : undefined} data-few={few || undefined} style={few ? ({ '--ds-at': at, '--ds-others': options.length - 1, ...(word ? { '--ds-word': `${word}px` } : {}) } as CSSProperties) : undefined}>
      {few && !!word && <span className="ds-segments-tile" />}
      {!few && tile && <span className="ds-segments-tile" style={{ '--ds-x': `${tile.x}px`, '--ds-width': `${tile.width}px` } as CSSProperties} />}
      {options.map((o) => {
        const on = o.value === value;
        const one = (
          <label className="ds-segment" key={o.value} data-on={on || undefined} data-icon={o.icon ? true : undefined}>
            <input className="ds-segment-input" type="radio" name={name} value={o.value} checked={on} {...(few ? { 'aria-label': o.label } : {})} onChange={() => onChange(o.value)} />
            {o.icon && <Glyph name={o.icon} />}
            {few ? <span className="ds-segment-word"><span>{o.label}</span></span> : o.label}
          </label>
        );
        return few ? <Untipped.Provider key={o.value} value={on}><Tooltip label={o.label}>{one}</Tooltip></Untipped.Provider> : one;
      })}
    </div>
  );
}
