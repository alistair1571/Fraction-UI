'use client';
import { useLayoutEffect, useRef } from 'react';
import { Button } from '../button/button.web';
import { CopyButton } from '../copy-button/copy-button.web';
import { Glyph } from '../icon/icon.web';
import { play } from '../shared/motion.web';
import { Text } from '../text/text.web';
import './empty-state.css';
import { useTries, words, type EmptyStateProps } from './empty-state.props';

export function EmptyState(props: EmptyStateProps) {
  const { title, detail, action, main = true, level = 2, kind = 'empty' } = props;
  const it = useTries(props);
  const said = useRef<HTMLDivElement>(null);
  const last = useRef(title);
  // One set of words crosses over to the next in the same place.
  useLayoutEffect(() => { if (last.current !== title) play(said.current!, [{ opacity: 0 }, { opacity: 1 }], 'effect'); last.current = title; }, [title]);
  const face = { label: action?.label ?? '', variant: main ? 'primary' : 'secondary' } as const;
  return (
    <div className="ds-empty">
      {/* A status, so a search that finds nothing is announced. */}
      <div ref={said} className="ds-empty-words" role="status" data-kind={kind}>
        {kind === 'closed' && <span className="ds-empty-lock"><Glyph name="lock" /></span>}
        <Text kind="heading" level={level}>{title}</Text>
        {detail && <Text kind="small" tone="muted">{detail}</Text>}
        {it.still && <span className="ds-empty-still"><Text kind="small">{it.still}</Text></span>}
      </div>
      {action && (action.href !== undefined ? <Button {...face} href={action.href} /> : <Button {...face} onPress={it.onPress!} {...(kind === 'closed' ? { doneLabel: words.asked } : {})} />)}
      {it.reference && <span className="ds-empty-ref">Reference <span className="ds-empty-code">{it.reference}</span><CopyButton look="icon" size="sm" value={it.reference} about="the reference" /></span>}
    </div>
  );
}
