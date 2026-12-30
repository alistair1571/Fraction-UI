'use client';
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Button } from '../button/button.web';
import { IconButton } from '../icon-button/icon-button.web';
import { Acts, Chosen } from '../shared/chosen.web';
import { leaveBehind } from '../shared/motion.web';
import './selection-bar.css';
import { saidOf, wordsOf, type Says, type SelectionBarProps } from './selection-bar.props';

export function SelectionBar(props: SelectionBarProps) { return <Floating {...props} />; }

export function Floating(props: SelectionBarProps & Says) {
  const said = props.says && props.count ? `${props.count} ${props.says}` : saidOf(props);
  return <>{props.count > 0 && <Bar {...props} said={said} />}<span className="ds-hidden" role="status">{said}</span></>;
}

const typing = 'input:not([type=checkbox], [type=radio]), textarea, select, [contenteditable=true], [contenteditable=""]';

function Bar({ count, actions, onClear, noun, total, onAll, within, says, said }: SelectionBarProps & Says & { said: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  useLayoutEffect(() => { const el = ref.current!; return () => leaveBehind(el); }, []);

  // Focus goes back to the last thing that was chosen, so it is remembered as each one is.
  const last = useRef<HTMLElement>(undefined);
  useEffect(() => { const on = document.activeElement; if (on instanceof HTMLElement && on !== document.body && !bar.current!.contains(on)) last.current = on; }, [count]);
  const clear = () => {
    if (busy) return;
    if (bar.current?.contains(document.activeElement)) last.current?.focus({ preventScroll: true });
    onClear();
  };
  const now = useRef(clear);
  now.current = clear;
  useEffect(() => {
    const key = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || (e.target as Element).matches?.(typing)) return;
      // Something open over the page takes Escape first.
      const over = document.querySelector('dialog[open], [popover]:popover-open');
      if (over && !over.contains(bar.current)) return;
      e.preventDefault();
      now.current();
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);

  // One stop in the tab order. The arrows move inside it.
  const buttons = () => [...bar.current!.querySelectorAll<HTMLButtonElement>('button')].filter((b) => !b.disabled && !b.closest('[popover]'));
  const at = useRef<HTMLButtonElement>(undefined);
  useLayoutEffect(() => {
    const all = buttons();
    const on = at.current && all.includes(at.current) ? at.current : all[0];
    for (const b of all) b.tabIndex = b === on ? 0 : -1;
  });
  const keys = (e: KeyboardEvent) => {
    const all = buttons();
    const i = all.indexOf(e.target as HTMLButtonElement);
    if (i < 0) return;
    const to = { ArrowRight: (i + 1) % all.length, ArrowLeft: (i - 1 + all.length) % all.length, Home: 0, End: all.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    all[to]!.focus();
  };
  const all = !says && total !== undefined && count >= total;
  return (
    <div ref={ref} className="ds-selection" data-within={within || undefined}>
      <div className="ds-selection-in">
        <div
          ref={bar} className="ds-selection-bar" role="toolbar" aria-label={said} onKeyDown={keys}
          onFocus={(e) => { const b = e.target as unknown as HTMLButtonElement; if (b.closest('[popover]')) return; at.current = b; for (const x of buttons()) x.tabIndex = x === b ? 0 : -1; }}
        >
          <IconButton icon="close" label="Clear the choice" disabled={busy} onPress={clear} />
          <Chosen count={count} words={says ?? wordsOf(count, noun)} {...(all ? { before: 'All' } : {})} />
          {onAll && total !== undefined && !all && <Button size="sm" variant="quiet" label={`All ${total}`} disabled={busy} onPress={onAll} />}
          <span className="ds-selection-gap" />
          <Acts actions={actions} size="md" onBusy={setBusy} />
        </div>
      </div>
    </div>
  );
}
