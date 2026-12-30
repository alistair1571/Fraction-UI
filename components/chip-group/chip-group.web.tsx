'use client';
import { useRef } from 'react';
import { Glyph } from '../icon/icon.web';
import { useMoved, useMoves } from '../shared/motion.web';
import './chip-group.css';
import type { ChipGroupProps } from './chip-group.props';

export function ChipGroup({ label, value, onChange, options, scroll }: ChipGroupProps) {
  const ref = useRef<HTMLDivElement>(null);
  // The tick makes a chip wider, so the ones after it move along.
  useMoves(ref);
  const moved = useMoved(value.join('\n'));
  return (
    <div ref={ref} className="ds-chips" data-moved={moved || undefined} role="group" aria-label={label} data-scroll={scroll || undefined}>
      {options.map((o) => {
        const on = value.includes(o.value);
        return (
          <button
            className="ds-chip"
            key={o.value}
            type="button"
            aria-pressed={on}
            // Always in the order of the options, whatever order they were pressed in.
            onClick={() => onChange(options.filter((x) => (x.value === o.value ? !on : value.includes(x.value))).map((x) => x.value))}
          >
            {on && <Glyph name="check" size="sm" />}
            {o.label}
            {o.count !== undefined && <span className="ds-chip-count">{` ${o.count}`}</span>}
          </button>
        );
      })}
    </div>
  );
}
