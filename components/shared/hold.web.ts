import { useEffect, useRef } from 'react';

type Ask = (go: () => void, by: 'link' | 'back') => void;
const asks: Ask[] = [];
let free = false;
let marked = false;
let listening = false;

/** Runs something that would otherwise be asked about. */
function pass(run: () => void) { free = true; run(); setTimeout(() => { free = false; }, 1000); }
/** A link that would take people away from here. One marked data-keeps does not, because what was typed is still there after it. */
function away(e: MouseEvent): HTMLAnchorElement | undefined {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return undefined;
  const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href]');
  if (!a || a.hasAttribute('download') || a.dataset.keeps !== undefined || (a.target && a.target !== '_self') || !/^https?:$/.test(a.protocol)) return undefined;
  return a.pathname === location.pathname && a.search === location.search && a.hash ? undefined : a;
}
function listen() {
  if (listening) return;
  listening = true;
  document.addEventListener('click', (e) => {
    const ask = asks.at(-1);
    const a = ask && !free && away(e);
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    ask(() => pass(() => a.click()), 'link');
  }, true);
  window.addEventListener('beforeunload', (e) => { if (asks.length && !free) e.preventDefault(); });
  // The page holds a second entry for the same address, so Back stays here and can be asked about.
  window.addEventListener('popstate', (e) => {
    const was = marked;
    marked = !!e.state?.dsHeld;
    if (!was || !e.state?.dsHeldFrom) return;
    const ask = asks.at(-1);
    if (ask && !free) { history.forward(); ask(() => pass(() => history.go(-2)), 'back'); }
    // Nothing is held any more, so one press of Back goes back one page.
    else if (!free) history.back();
  });
}

/** While on, leaving the page asks first: a link, Back, or closing the tab. go carries on with it. The last one to ask is the one that is asked. */
export function useHold(on: boolean, ask: Ask) {
  const now = useRef(ask);
  useEffect(() => { now.current = ask; });
  useEffect(() => {
    if (!on) return;
    const one: Ask = (go, by) => now.current(go, by);
    asks.push(one);
    listen();
    if (!history.state?.dsHeld) {
      history.replaceState({ ...history.state, dsHeldFrom: true }, '');
      history.pushState({ ...history.state, dsHeldFrom: undefined, dsHeld: true }, '');
    }
    marked = true;
    return () => { asks.splice(asks.indexOf(one), 1); };
  }, [on]);
}
