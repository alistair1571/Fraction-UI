'use client';
import './switch.css';
import type { SwitchProps } from './switch.props';

export function Switch({ label, value, onChange, saving, disabled }: SwitchProps) {
  const change = (next: boolean) => { if (!saving) onChange(next); };
  return (
    <input
      className="ds-switch"
      type="checkbox"
      role="switch"
      aria-label={label}
      aria-busy={saving || undefined}
      checked={value}
      disabled={disabled}
      onChange={(e) => change(e.target.checked)}
      // Browsers change a checkbox with Space only, and use Enter to send the form.
      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) change(!value); } }}
    />
  );
}
