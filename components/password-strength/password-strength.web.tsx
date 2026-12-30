'use client';
import { useId, useLayoutEffect, useRef } from 'react';
import { Glyph } from '../icon/icon.web';
import { useMoved } from '../shared/motion.web';
import { Spinner } from '../shared/spinner.web';
import './password-strength.css';
import type { PasswordStrengthProps } from './password-strength.props';
import { useNeeds, type Need } from './use-needs';

function Line({ need }: { need: Need }) {
  const moved = useMoved(need.met);
  return (
    <li className="ds-need" data-met={need.met || undefined} data-wrong={need.wrong || undefined} data-moved={moved || undefined}>
      <span className="ds-need-mark" aria-hidden="true">{need.wrong ? <Glyph name="error" size="sm" /> : need.met ? <Glyph name="check" size="sm" /> : need.busy ? <Spinner /> : <span className="ds-need-dot" />}</span>
      <span>{need.label}<span className="ds-hidden">{need.met ? ', done' : need.wrong ? '' : ', not yet'}</span></span>
    </li>
  );
}

export function PasswordStrength(props: PasswordStrengthProps) {
  const { needs, said } = useNeeds(props);
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  // Ties the list to the nearest password field above it, and tells password managers that this one is new.
  useLayoutEffect(() => {
    let field: Element | null | undefined;
    for (let at: Element | null = ref.current; at && !field; at = at.parentElement) for (let up = at.previousElementSibling; up && !field; up = up.previousElementSibling) field = up.matches('input') ? up : [...up.querySelectorAll('input[autocomplete$="password"]')].at(-1);
    if (!field) return;
    if (field.getAttribute('autocomplete') !== 'new-password') field.setAttribute('autocomplete', 'new-password');
    const ids = (field.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean);
    if (!ids.includes(id)) field.setAttribute('aria-describedby', [...ids, id].join(' '));
  });
  return (
    <div ref={ref} className="ds-needs">
      <ul id={id} className="ds-needs-list" aria-label="What the password needs">{needs.map((n, i) => <Line key={i} need={n} />)}</ul>
      <span className="ds-hidden" role="status">{said}</span>
    </div>
  );
}
