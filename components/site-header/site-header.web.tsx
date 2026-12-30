'use client';
import { cloneElement, isValidElement, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactElement } from 'react';
import { Glyph } from '../icon/icon.web';
import { Anchor } from '../shared/anchor.web';
import { Glide } from '../shared/glide.web';
import { useNarrow } from '../shared/size.web';
import './site-header.css';
import type { SiteHeaderProps } from './site-header.props';

const stops = 'a[href], button:not(:disabled)';

export function SiteHeader({ name, mark, links, at, action, signIn }: SiteHeaderProps) {
  const id = useId();
  const head = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const full = useRef<HTMLDivElement>(null);
  const narrow = useNarrow(720);
  const [lit, setLit] = useState(-1);
  const [open, setOpen] = useState(-1);
  const [menu, setMenu] = useState(false);
  // The panel keeps its last place and size while it fades.
  const was = useRef(-1);
  const holds = (x: SiteHeaderProps['links'][number]) => x.href === at || !!x.items?.some((y) => y.href === at);
  const press = (i: number) => head.current!.querySelector<HTMLElement>(`[data-nth="${i}"]`);

  // The bar is 72 high and stays with 56 of it in view, so it gets slimmer with the scroll and nothing below it moves. This is only for the line and the background.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const watch = new IntersectionObserver(([e]) => { if (e!.isIntersecting) head.current?.toggleAttribute('data-slim', e!.intersectionRatio < 0.97); }, { threshold: [0.8, 0.9, 0.97, 1] });
    watch.observe(head.current!);
    return () => watch.disconnect();
  }, []);
  useEffect(() => { if (narrow) setOpen(-1); else setMenu(false); }, [narrow]);
  useEffect(() => { setOpen(-1); setMenu(false); }, [at]);

  useLayoutEffect(() => {
    const el = panel.current;
    // On a phone the links are hidden, so there is nothing to measure.
    if (!el?.offsetParent || open < 0) { was.current = -1; return; }
    const list = el.querySelector<HTMLElement>(`[data-of="${open}"]`)!;
    const from = press(open)!;
    let x = 0;
    for (let up: HTMLElement | null = from; up && up !== el.offsetParent; up = up.offsetParent as HTMLElement | null) x += up.offsetLeft;
    // Opening starts in the right place. Only a change from one link to another moves it.
    if (was.current < 0) el.style.transition = 'none';
    el.style.setProperty('--ds-x', `${Math.min(x, (el.offsetParent as HTMLElement).offsetWidth - el.offsetWidth)}px`);
    el.style.setProperty('--ds-high', `${list.offsetHeight}px`);
    if (was.current < 0) { void el.offsetWidth; el.style.transition = ''; }
    was.current = open;
  }, [open]);

  useEffect(() => {
    if (open < 0) return;
    const out = (e: Event) => { if (!head.current?.contains(e.target as Node)) setOpen(-1); };
    document.addEventListener('pointerdown', out);
    return () => document.removeEventListener('pointerdown', out);
  }, [open]);

  const keys = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      if (open >= 0) { e.stopPropagation(); press(open)?.focus(); setOpen(-1); }
      else if (menu) { e.stopPropagation(); setMenu(false); burger.current?.focus(); }
      return;
    }
    if (menu && e.key === 'Tab') {
      const all = [burger.current!, ...full.current!.querySelectorAll<HTMLElement>(stops)];
      const i = all.indexOf(head.current!.ownerDocument.activeElement as HTMLElement);
      const to = e.shiftKey ? (i <= 0 ? all.length - 1 : -1) : i < 0 || i === all.length - 1 ? 0 : -1;
      if (to >= 0) { e.preventDefault(); all[to]!.focus(); }
      return;
    }
    if (open < 0) return;
    // The panel comes after all the links in the page, so the way into it and out of it is set here.
    const items = [...panel.current!.querySelectorAll<HTMLElement>(`[data-of="${open}"] a`)];
    const i = items.indexOf(document.activeElement as HTMLElement);
    const from = document.activeElement === press(open);
    const move = (to: HTMLElement | null | undefined) => { if (to) { e.preventDefault(); to.focus(); } };
    if (e.key === 'ArrowDown' && (from || i >= 0)) move(items[(i + 1) % items.length]);
    else if (e.key === 'ArrowUp' && i >= 0) move(items[(i - 1 + items.length) % items.length]);
    else if (e.key === 'Tab' && !e.shiftKey && from) move(items[0]);
    else if (e.key === 'Tab' && e.shiftKey && i === 0) move(press(open));
    else if (e.key === 'Tab' && !e.shiftKey && i === items.length - 1) { move(press(open + 1) ?? head.current!.querySelector<HTMLElement>('.ds-site-end a, .ds-site-end button')); setOpen(-1); }
  };
  const skip = (e: MouseEvent) => {
    const main = document.querySelector<HTMLElement>('main');
    if (!main) return;
    e.preventDefault();
    if (!main.hasAttribute('tabindex')) { main.tabIndex = -1; main.style.outline = '0'; }
    main.focus();
  };
  const tab = lit >= 0 ? lit : open;
  const big = isValidElement(action) ? cloneElement(action as ReactElement<{ size?: string; fullWidth?: boolean }>, { size: 'lg', fullWidth: true }) : action;
  return (
    <header ref={head} className="ds-site" data-menu={menu || undefined} onKeyDown={keys} onBlur={(e) => { if (open >= 0 && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(-1); }}>
      <a className="ds-site-skip" href="#main" onClick={skip}>Skip to the content</a>
      <div className="ds-site-bar">
        <Anchor className="ds-site-name" href="/" aria-label={mark ? name : undefined}>{mark ?? name}</Anchor>
        <nav className="ds-site-links" aria-label="Main" onPointerLeave={() => setLit(-1)}>
          <Glide on={tab >= 0 ? `[data-nth="${tab}"]` : '[data-none]'} />
          {links.map((x, i) => {
            const shared = {
              'data-nth': i, className: 'ds-site-link', 'data-here': holds(x) || undefined,
              onPointerEnter: (e: { pointerType: string }) => { if (e.pointerType !== 'mouse') return; setLit(i); if (open >= 0 && x.items) setOpen(i); },
            };
            return x.items
              ? <button key={x.href} {...shared} type="button" aria-expanded={open === i} aria-controls={`${id}-${i}`} aria-current={holds(x) ? 'true' : undefined} onClick={() => setOpen(open === i ? -1 : i)}>{x.label}<Glyph name="expand" size="sm" /></button>
              : <Anchor key={x.href} {...shared} href={x.href} aria-current={x.href === at ? 'page' : undefined}>{x.label}</Anchor>;
          })}
        </nav>
        <div ref={panel} className="ds-site-panel" data-open={open >= 0 || undefined} inert={open < 0}>
          {links.map((x, i) => x.items && (
            <ul key={x.href} id={`${id}-${i}`} data-of={i} data-on={open === i || undefined} inert={open !== i} aria-label={x.label}>
              {x.items.map((y) => <li key={y.href}><Anchor href={y.href} aria-current={y.href === at ? 'page' : undefined} onClick={() => setOpen(-1)}><b>{y.label}</b>{' '}<small>{y.detail}</small></Anchor></li>)}
            </ul>
          ))}
        </div>
        <div className="ds-site-end">
          {signIn && <Anchor className="ds-site-in" href={signIn}>Sign in</Anchor>}
          {action}
          <button ref={burger} className="ds-site-burger" type="button" aria-label="Menu" aria-expanded={menu} aria-controls={`${id}-menu`} onClick={() => setMenu(!menu)}><span /><span /></button>
        </div>
      </div>
      <div ref={full} className="ds-site-menu" id={`${id}-menu`} inert={!menu}>
        <nav aria-label="Menu">
          {[...links, ...(signIn ? [{ label: 'Sign in', href: signIn }] : [])].map((x) => <Anchor key={x.href} href={x.href} aria-current={x.href === at ? 'page' : undefined} onClick={() => setMenu(false)}>{x.label}</Anchor>)}
        </nav>
        {big && <div>{big}</div>}
      </div>
    </header>
  );
}
