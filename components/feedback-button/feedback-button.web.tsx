'use client';
import { useId, useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { Button } from '../button/button.web';
import { Face } from '../button/face.web';
import { FormField } from '../form-field/form-field.web';
import { IconButton } from '../icon-button/icon-button.web';
import { Glyph } from '../icon/icon.web';
import { Input } from '../input/input.web';
import { leaveBehind, useGrow } from '../shared/motion.web';
import { Ring } from '../shared/ring.web';
import { Unfold } from '../shared/unfold.web';
import './feedback-button.css';
import type { FeedbackButtonProps } from './feedback-button.props';
import { useFeedback } from './use-feedback';

export function FeedbackButton({ label, question, onSend, answers, thanks = 'Thank you', opens = 'down' }: FeedbackButtonProps) {
  const id = useId();
  const it = useFeedback({ onSend, ...(answers ? { answers } : {}) });
  const around = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const inside = useRef(false);
  const was = useRef(it.open);
  useLayoutEffect(() => {
    if (was.current === it.open) return;
    was.current = it.open;
    if (!it.open && inside.current) button.current?.focus({ preventScroll: true });
    inside.current = it.open;
  }, [it.open]);
  return (
    <div ref={around} className="ds-feedback" data-open={it.open || undefined} onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) inside.current = false; }} onFocus={() => { if (it.open) inside.current = true; }}>
      <Face label={label} variant="secondary" box={button} press={it.show} more={{ 'aria-expanded': it.open }} />
      {it.open && <Panel {...{ it, id, label, question, thanks, opens, around }} {...(answers ? { answers } : {})} />}
      <span className="ds-hidden" role="status">{it.sent ? thanks : it.failed ?? ''}</span>
    </div>
  );
}

type Inside = Pick<FeedbackButtonProps, 'label' | 'question' | 'answers'> & { it: ReturnType<typeof useFeedback>; id: string; thanks: string; opens: 'up' | 'down'; around: React.RefObject<HTMLDivElement | null> };
/** The button, grown. It lies over what is beside it, so nothing on the page moves. */
function Panel({ it, id, label, question, answers, thanks, opens, around }: Inside) {
  const ref = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLElement>(null);
  const line = useRef<HTMLParagraphElement>(null);
  useGrow(ref);
  useLayoutEffect(() => {
    const el = ref.current!, box = around.current!;
    const words = box.querySelector('.ds-button-label')!.getBoundingClientRect();
    const place = () => {
      const at = box.getBoundingClientRect();
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const margin = parseFloat(getComputedStyle(box).getPropertyValue('--space-group')) * rem || rem;
      // As wide as what holds it, on a phone. Where that is a narrow row, as wide as the window lets it.
      const room = box.parentElement!.getBoundingClientRect();
      const page = document.documentElement.clientWidth;
      const enough = room.width >= Math.min(20 * rem, page - 2 * margin) * 0.75;
      const left = enough ? Math.max(0, room.left) : margin, right = enough ? Math.min(page, room.right) : page - margin;
      const wide = Math.min(20 * rem, right - left);
      const start = Math.max(left, Math.min(at.left + at.width / 2 > (left + right) / 2 ? at.right - wide : at.left, right - wide));
      const x = at.left - start;
      const set = (name: string, value: string) => el.style.setProperty(name, value);
      set('--ds-wide', `${wide}px`);
      set('--ds-x', `${-x}px`);
      // The edges of the button, counted from the edges of the panel.
      const shut = `calc(100% - ${at.height}px)`;
      set('--ds-from', `${opens === 'up' ? shut : '0'} calc(100% - ${x + at.width}px) ${opens === 'up' ? '0' : shut} ${x}px`);
    };
    place();
    const spot = title.current!.getBoundingClientRect();
    el.style.setProperty('--ds-dx', `${words.left - spot.left}px`);
    el.style.setProperty('--ds-dy', `${words.top - spot.top}px`);
    (el.querySelector<HTMLElement>('[aria-pressed=true]') ?? el.querySelector<HTMLElement>('.ds-feedback-answer') ?? el.querySelector<HTMLElement>('textarea'))?.focus({ preventScroll: true });
    window.addEventListener('resize', place);
    return () => { window.removeEventListener('resize', place); leaveBehind(el); };
  }, [around, opens]);
  useLayoutEffect(() => { if (it.sent) line.current?.focus({ preventScroll: true }); }, [it.sent]);
  const chose = useRef(it.answer);
  useLayoutEffect(() => {
    if (chose.current === it.answer) return;
    chose.current = it.answer;
    if (it.answer !== undefined) ref.current?.querySelector('textarea')?.focus({ preventScroll: true });
  }, [it.answer]);
  const keys = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); it.close(); }
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); void it.send(); }
  };
  return (
    <div ref={ref} className="ds-feedback-panel" role="group" aria-labelledby={`${id}-title`} data-opens={opens} data-sent={it.sent || undefined} style={{ '--ds-round': 'var(--radius-card)' } as CSSProperties} onKeyDown={keys}>
      {it.sent ? <p ref={line} id={`${id}-title`} className="ds-feedback-thanks" tabIndex={-1}><Ring result="done" />{thanks}</p> : (
        <>
          <div className="ds-feedback-head"><strong ref={title} id={`${id}-title`} className="ds-feedback-title">{label}</strong><IconButton icon="close" label="Close" size="sm" disabled={it.busy} onPress={it.close} /></div>
          <div className="ds-feedback-in">
            {answers?.length ? <div className="ds-feedback-answers" role="group" aria-labelledby={`${id}-title`}>{answers.map((a) => <button key={a.value} type="button" className="ds-feedback-answer" aria-pressed={a.value === it.answer} disabled={it.busy} onClick={() => it.choose(a.value)}>{a.label}</button>)}</div> : null}
            <Unfold open={it.writes}>
              {() => (
                <div className="ds-feedback-words">
                  <FormField label={question} {...(it.missing ? { error: it.missing } : {})}><Input lines={3} value={it.text} onChange={it.setText} readOnly={it.busy} /></FormField>
                  {it.failed && <p className="ds-feedback-failed"><Glyph name="warning" size="sm" />{it.failed}</p>}
                  <Button label="Send" fullWidth loading={it.busy} onPress={() => { void it.send(); }} />
                </div>
              )}
            </Unfold>
          </div>
        </>
      )}
    </div>
  );
}
