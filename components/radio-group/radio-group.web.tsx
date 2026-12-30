'use client';
import { useId, useRef } from 'react';
import { Glyph } from '../icon/icon.web';
import { Glide } from '../shared/glide.web';
import { useGrow } from '../shared/motion.web';
import './radio-group.css';
import type { RadioGroupProps } from './radio-group.props';

export function RadioGroup({ label, value, onChange, options, hint, error, look = 'plain', hideLabel }: RadioGroupProps) {
  const id = useId();
  const live = useRef<HTMLDivElement>(null);
  useGrow(live);
  return (
    <div
      className="ds-radios"
      role="radiogroup"
      aria-labelledby={`${id}-label`}
      aria-describedby={[hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined}
      aria-invalid={error ? true : undefined}
      data-look={look}
    >
      <span className={hideLabel ? 'ds-hidden' : 'ds-radios-label'} id={`${id}-label`}>{label}</span>
      {hint && <p className="ds-radios-hint" id={`${id}-hint`}>{hint}</p>}
      <div className="ds-radios-list">
        {look === 'cards' && <Glide on=".ds-radio:has(:checked)" look="ring" />}
        {options.map((o, i) => (
          <label className="ds-radio" key={o.value} data-off={o.disabled || undefined}>
            <input
              className="ds-radio-dot"
              type="radio"
              name={id}
              value={o.value}
              checked={o.value === value}
              disabled={o.disabled}
              aria-labelledby={`${id}-${i}${o.aside ? ` ${id}-${i}-aside` : ''}`}
              aria-describedby={o.detail ? `${id}-${i}-detail` : undefined}
              onChange={() => onChange(o.value)}
            />
            <span className="ds-radio-body">
              <span className="ds-radio-text">
                <span className="ds-radio-name" id={`${id}-${i}`}>{o.label}</span>
                {o.detail && <span className="ds-radio-detail" id={`${id}-${i}-detail`}>{o.detail}</span>}
              </span>
              {o.aside && <span className="ds-radio-aside" id={`${id}-${i}-aside`}>{o.aside}</span>}
            </span>
          </label>
        ))}
      </div>
      <div ref={live} className="ds-radios-live" aria-live="polite">{error && <p className="ds-radios-error" id={`${id}-error`}><Glyph name="error" size="sm" />{error}</p>}</div>
    </div>
  );
}
