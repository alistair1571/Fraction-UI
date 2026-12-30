'use client';
import { useEffect, useRef, useState } from 'react';
import { EmojiPicker } from '../emoji-picker/emoji-picker.web';
import '../icon-button/icon-button.css';
import { Glyph } from '../icon/icon.web';
import { play, useMoves } from '../shared/motion.web';
import { Near, type Spot } from '../shared/near.web';
import { Popup } from '../shared/popup.web';
import { Roll } from '../shared/roll.web';
import './reactions.css';
import { how, nameOf, six, useGiven, who, type Given, type ReactionsProps } from './reactions.props';

function Pill({ g, onPress }: { g: Given; onPress: (() => void) | undefined }) {
  const face = useRef<HTMLSpanElement>(null);
  const was = useRef(g.mine);
  useEffect(() => { if (g.mine && !was.current) play(face.current!, [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], 'move-fast'); was.current = g.mine; }, [g.mine]);
  const inside = <><span ref={face} className="ds-reaction-face" aria-hidden="true">{g.emoji}</span><Roll text={String(how(g))} value={how(g)} /><span className="ds-reaction-who" aria-hidden="true">{who(g)}</span></>;
  const name = `${nameOf(g.emoji)}, ${how(g)}: ${who(g)}`;
  return onPress
    ? <button type="button" className="ds-reaction" aria-pressed={!!g.mine} aria-label={name} onClick={onPress}>{inside}</button>
    : <span className="ds-reaction" role="img" aria-label={name}>{inside}</span>;
}

export function Reactions({ about, given, onReact, quick = six, only = false }: ReactionsProps) {
  const [shown, react] = useGiven(given, onReact);
  const [open, setOpen] = useState<'six' | 'all'>();
  const [spot, setSpot] = useState<Spot>();
  const [said, setSaid] = useState('');
  const row = useRef<HTMLSpanElement>(null);
  const add = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLSpanElement>(null);
  useMoves(row, { of: '.ds-reaction' });
  const close = (back = true) => { setOpen(undefined); if (back) add.current?.focus({ preventScroll: true }); };
  const give = (emoji: string) => { const on = shown.find((g) => g.emoji === emoji)?.mine; react(emoji); setSaid(`${nameOf(emoji)} ${on ? 'taken back' : 'added'}`); };
  useEffect(() => {
    if (open !== 'six') return;
    const box = panel.current!.querySelector<HTMLElement>('.ds-reaction-six')!;
    [...box.children].forEach((x, i) => { const run = play(x, [{ opacity: 0, transform: 'translateY(60%) scale(0.4)' }, { opacity: 1, transform: 'none' }], 'move-fast'); run?.effect?.updateTiming({ delay: i * 30, fill: 'backwards' }); });
    box.querySelector('button')!.focus({ preventScroll: true });
    const away = (e: Event) => { if (e.type === 'scroll' || !panel.current?.contains(e.target as Node)) close(false); };
    document.addEventListener('pointerdown', away);
    window.addEventListener('scroll', away, true);
    return () => { document.removeEventListener('pointerdown', away); window.removeEventListener('scroll', away, true); };
  }, [open]);
  if (!onReact && !shown.length) return null;
  return (
    <span ref={panel} className="ds-reactions" data-none={!shown.length || undefined} data-open={open ? '' : undefined} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => {
      if (!open) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      const step = open === 'six' ? { ArrowRight: 1, ArrowLeft: -1 }[e.key] : undefined;
      if (step) { e.preventDefault(); const all = [...panel.current!.querySelectorAll<HTMLElement>('.ds-reaction-six > button')]; all[(all.indexOf(document.activeElement as HTMLElement) + step + all.length) % all.length]?.focus(); }
    }} onBlur={(e) => { if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close(false); }}>
      <span ref={row} className="ds-reactions-row" role="group" aria-label={`Reactions to ${about}`}>
        {shown.map((g) => <Pill key={g.emoji} g={g} onPress={onReact && (() => give(g.emoji))} />)}
        {onReact && <button ref={add} type="button" className="ds-icon-button ds-reactions-add" data-variant="plain" data-size="sm" aria-label={`Add a reaction to ${about}`} aria-haspopup="true" aria-expanded={!!open} title={open ? undefined : 'React'} onClick={() => { if (open) { close(); return; } const r = add.current!.getBoundingClientRect(); setSpot({ x: r.left, top: r.top, bottom: r.bottom }); setOpen('six'); }}><Glyph name="react" /></button>}
      </span>
      {open === 'six' && spot && (
        <Near at={spot} className="ds-reaction-near">
          <span className="ds-reaction-six" role="group" aria-label="Reactions">
            {quick.slice(0, 6).map((e) => <button key={e} type="button" aria-label={nameOf(e)} onClick={() => { close(); give(e); }}>{e}</button>)}
            {!only && <button type="button" aria-label="More emoji" onClick={() => setOpen('all')}><Glyph name="add" /></button>}
          </span>
        </Near>
      )}
      {open === 'all' && <Popup anchor={add} onClose={() => close(false)} role="dialog" aria-label="Choose an emoji"><div className="ds-reaction-all" ref={(el) => { el?.querySelector('input')?.focus({ preventScroll: true }); }}><EmojiPicker onPick={(e) => { close(); if (!shown.find((g) => g.emoji === e)?.mine) give(e); }} /></div></Popup>}
      <span className="ds-hidden" role="status">{said}</span>
    </span>
  );
}
