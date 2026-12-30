'use client';
import { useRef, type PointerEvent } from 'react';
import { moves } from '../shared/motion.web';
import { Do, Say } from '../shared/say.web';
import './call-to-action.css';
import type { CallToActionProps } from './call-to-action.props';

export function CallToAction({ title, text, action, terms, next, panel = false, level = 2 }: CallToActionProps) {
  const light = useRef<HTMLSpanElement>(null);
  // From the middle of the panel, as a share of how far the light may lean.
  const lean = (e: PointerEvent<HTMLElement>) => {
    const el = light.current;
    if (!el || e.pointerType !== 'mouse' || !moves(el)) return;
    const box = e.currentTarget.getBoundingClientRect();
    el.style.setProperty('--ds-x', String((e.clientX - box.left) / box.width - 0.5));
    el.style.setProperty('--ds-y', String((e.clientY - box.top) / box.height - 0.5));
  };
  const rest = () => { for (const k of ['--ds-x', '--ds-y']) light.current?.style.removeProperty(k); };
  return (
    <section className="ds-ask" data-panel={panel || undefined} {...(panel ? { onPointerMove: lean, onPointerLeave: rest } : {})}>
      {panel && <span ref={light} className="ds-ask-light" aria-hidden="true" />}
      <div className="ds-ask-in" data-next={next?.length ? true : undefined}>
        <Say title={title} text={text} level={level}><Do action={action} terms={terms} /></Say>
        {next?.length ? <ol className="ds-ask-next">{next.map((x) => <li key={x}>{x}</li>)}</ol> : null}
      </div>
    </section>
  );
}
