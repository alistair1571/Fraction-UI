'use client';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import '../count-badge/count-badge.css';
import { face, named } from '../count-badge/count-badge.props';
import { Glyph } from '../icon/icon.web';
import { Glide } from '../shared/glide.web';
import { play, useMoved } from '../shared/motion.web';
import { useAnchor } from '../shared/provider.web';
import './tab-bar.css';
import type { TabBarProps } from './tab-bar.props';

type Item = TabBarProps['items'][number];
function One({ item, on, onPress }: { item: Item; on: boolean; onPress: () => void }) {
  const anchor = useAnchor(item.href ?? '');
  const count = item.count && item.count > 0 ? item.count : 0;
  const moved = useMoved(count);
  const shared = { className: 'ds-tabbar-item', 'aria-current': on ? ('page' as const) : undefined };
  const inside = (
    <>
      <span className="ds-tabbar-spot"><Glyph name={item.icon} size="lg" />{count > 0 && <span key={face(count)} className="ds-count" data-moved={moved || undefined} aria-hidden="true">{face(count)}</span>}</span>
      <span className="ds-tabbar-word">{item.label}</span>
      {count > 0 && <span className="ds-hidden">{named('', count, item.countLabel ?? 'new')}</span>}
    </>
  );
  if (item.href === undefined) return <button {...shared} type="button" onClick={onPress}>{inside}</button>;
  const press = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    onPress();
    // Pressing the one that is open goes back to its start, and does not load it again.
    if (on) e.preventDefault(); else anchor.onClick(e);
  };
  return <a {...shared} href={item.href} onClick={press}>{inside}</a>;
}

export function TabBar({ items, value, onChange, label = 'Main' }: TabBarProps) {
  const list = useRef<HTMLUListElement>(null);
  const [away, setAway] = useState(false);
  // It makes room for the keyboard.
  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return;
    const look = () => setAway(innerHeight - view.height * view.scale > 150);
    view.addEventListener('resize', look);
    return () => view.removeEventListener('resize', look);
  }, []);
  // The tile stretches on the way, and the new icon gives and springs back.
  const was = useRef(value);
  useEffect(() => {
    if (was.current === value) return;
    was.current = value;
    const tile = list.current!.querySelector('.ds-glide');
    const icon = list.current!.querySelector('[aria-current] .ds-icon');
    if (tile) play(tile, [{ scale: '1 1' }, { scale: '1.24 0.9' }, { scale: '1 1' }], 'move-fast');
    if (icon) play(icon, [{ transform: 'scale(1)' }, { transform: 'scale(0.82)' }, { transform: 'scale(1)' }], 'touch');
  }, [value]);
  return (
    <nav className="ds-tabbar" aria-label={label} data-away={away || undefined}>
      <ul ref={list} className="ds-tabbar-list">
        <Glide item on="[aria-current] > .ds-tabbar-spot" />
        {items.map((x) => <li key={x.value}><One item={x} on={x.value === value} onPress={() => onChange(x.value)} /></li>)}
      </ul>
    </nav>
  );
}
