'use client';
import { useEffect, useId, useRef } from 'react';
import { Glyph } from '../icon/icon.web';
import { useGrow, useMoved } from '../shared/motion.web';
import './checkbox.css';
import type { CheckboxProps } from './checkbox.props';

export function Checkbox({ label, value, onChange, detail, mixed = false, error, disabled }: CheckboxProps) {
  const id = useId();
  const ref = useRef<HTMLInputElement>(null);
  const live = useRef<HTMLDivElement>(null);
  useGrow(live);
  const moved = useMoved(`${value}${mixed}`);
  // Mixed can only be set from code, and the browser clears it on every press.
  useEffect(() => { if (ref.current) ref.current.indeterminate = mixed; });
  return (
    <div className="ds-check" data-moved={moved || undefined}>
      <label className="ds-check-line" data-off={disabled || undefined}>
        <span className="ds-check-mark">
          <input
            ref={ref}
            className="ds-check-box"
            type="checkbox"
            checked={value}
            disabled={disabled}
            aria-labelledby={`${id}-label`}
            aria-describedby={[detail && `${id}-detail`, error && `${id}-error`].filter(Boolean).join(' ') || undefined}
            aria-invalid={error ? true : undefined}
            onChange={(e) => onChange(mixed || e.target.checked)}
          />
          {mixed ? <span className="ds-check-dash" /> : value && <Glyph name="check" size="sm" />}
        </span>
        <span className="ds-check-text">
          <span className="ds-check-label" id={`${id}-label`}>{label}</span>
          {detail && <span className="ds-check-detail" id={`${id}-detail`}>{detail}</span>}
        </span>
      </label>
      <div ref={live} className="ds-check-live" aria-live="polite">{error && <p className="ds-check-error" id={`${id}-error`}><Glyph name="error" size="sm" />{error}</p>}</div>
    </div>
  );
}
