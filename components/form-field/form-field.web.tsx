'use client';
import { useId, useRef } from 'react';
import { Glyph } from '../icon/icon.web';
import { useGrow } from '../shared/motion.web';
import { FieldContext } from './field-context';
import './form-field.css';
import type { FormFieldProps } from './form-field.props';

export function FormField({ label, children, hint, error, optional = false }: FormFieldProps) {
  const id = useId();
  const live = useRef<HTMLDivElement>(null);
  useGrow(live);
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className="ds-field">
      <label className="ds-field-label" htmlFor={id}>{label}{optional && <span className="ds-field-optional"> (optional)</span>}</label>
      {hint && <p className="ds-field-hint" id={`${id}-hint`}>{hint}</p>}
      <FieldContext.Provider value={{ id, label, hint, error, describedBy, required: !optional }}>{children}</FieldContext.Provider>
      <div ref={live} className="ds-field-live" aria-live="polite">{error && <p className="ds-field-error" id={`${id}-error`}><Glyph name="error" size="sm" />{error}</p>}</div>
    </div>
  );
}
