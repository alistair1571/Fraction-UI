'use client';
import { useEffect, useRef, useState } from 'react';
import { Glyph } from '../icon/icon.web';
import { shake } from '../shared/motion.web';
import './stepper.css';
import { brief, stateOf, type StepperProps } from './stepper.props';

export function Stepper({ label, steps, current, onStep, direction = 'across' }: StepperProps) {
  const list = useRef<HTMLOListElement>(null);
  const [said, setSaid] = useState('');
  const was = useRef(current);
  useEffect(() => {
    if (was.current === current) return;
    was.current = current;
    setSaid([brief({ steps, current }), steps[current]?.label].filter(Boolean).join(', '));
  }, [current]);
  // A new problem shakes its circle once.
  const wrong = steps.map((s) => s.problem ?? '');
  const had = useRef(wrong);
  useEffect(() => {
    wrong.forEach((p, i) => { if (p && p !== had.current[i]) shake(list.current!.children[i]!.querySelector('.ds-step-mark')!); });
    had.current = wrong;
  });
  const now = steps[current];
  const canGo = (i: number) => onStep && i < current;
  return (
    <div className="ds-steps" data-direction={direction}>
      <ol ref={list} className="ds-steps-list" aria-label={label}>
        {steps.map((s, i) => {
          const { state, words } = stateOf({ steps, current }, i);
          const inside = (
            <>
              <span className="ds-step-mark" aria-hidden="true"><b>{i + 1}</b><Glyph name="check" />{s.problem && <Glyph name="error" />}</span>
              <span className="ds-step-words" aria-hidden="true">
                <span className="ds-step-name">{s.label}</span>
                {s.problem ? <span className="ds-step-detail">{s.problem}</span> : s.detail && <span className="ds-step-detail">{s.detail}</span>}
              </span>
              <span className="ds-hidden">{words}{s.detail && `, ${s.detail}`}</span>
            </>
          );
          return (
            <li key={i} className="ds-step" data-state={state} data-problem={s.problem ? true : undefined} aria-current={state === 'now' ? 'step' : undefined}>
              {canGo(i) ? <button className="ds-step-in" type="button" onClick={() => onStep!(i)}>{inside}</button> : <span className="ds-step-in">{inside}</span>}
            </li>
          );
        })}
      </ol>
      {direction === 'across' && (
        <div className="ds-steps-brief" role="group" aria-label={label}>
          <span className="ds-step-detail">{brief({ steps, current })}</span>
          {now && <span key={current} className="ds-step-name" data-moved={said ? true : undefined}>{now.label}</span>}
          {now?.problem && <span className="ds-step-detail" data-problem="">{now.problem}</span>}
          <span className="ds-steps-bar">
            {steps.map((s, i) => { const part = <i data-on={i <= current || undefined} />; return canGo(i) ? <button key={i} type="button" aria-label={`Back to ${s.label}`} onClick={() => onStep!(i)}>{part}</button> : <span key={i}>{part}</span>; })}
          </span>
        </div>
      )}
      <span className="ds-hidden" role="status">{said}</span>
    </div>
  );
}
