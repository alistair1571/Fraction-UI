import type { MouseEvent } from 'react';
import './carry.css';
import { moves, timing, type How } from './motion.web';

const type = 'ds-carry';
let marked: { href: string; clear: () => void } | undefined;
let listening = false;

/** What moves takes the time of things that move. The rest goes first and comes last. */
function pace() {
  const root = document.documentElement;
  const times: [part: string, how: How, wait: How | undefined][] = [['group(ds-carry', 'move', undefined], ['old(ds-carry', 'effect', undefined], ['new(ds-carry', 'effect', undefined], ['old(root', 'effect-fast', undefined], ['new(root', 'effect', 'effect-fast']];
  for (const run of document.getAnimations()) {
    const pseudo = (run.effect as KeyframeEffect | null)?.pseudoElement;
    const at = times.find(([part]) => pseudo?.startsWith(`::view-transition-${part}`));
    if (at) run.effect!.updateTiming({ duration: timing(root, at[1]).ms, easing: timing(root, at[1]).curve, delay: at[2] ? timing(root, at[2]).ms : 0, fill: 'both' });
  }
}

/** Without a router the browser changes the page. It is told which card, and every other change of page stays as it was. */
function listen() {
  if (listening || !('onpageswap' in window)) return;
  listening = true;
  window.addEventListener('pageswap', (e) => {
    const to = e.activation?.entry.url;
    if (e.viewTransition && e.activation?.navigationType !== 'traverse' && (!marked || to !== marked.href)) e.viewTransition.skipTransition();
  });
  // Also when people come back, to a page the browser kept as it was.
  window.addEventListener('pagereveal', (e) => {
    if (!e.viewTransition) return;
    e.viewTransition.ready.then(pace).catch(() => {});
    void e.viewTransition.finished.finally(() => marked?.clear());
  });
}

function mark(card: HTMLElement, href: string) {
  marked?.clear();
  const parts = [[card.querySelector<HTMLElement>('[data-carry="picture"]'), 'ds-carry-picture'], [card.querySelector<HTMLElement>('[data-carry="title"]'), 'ds-carry-title']] as const;
  for (const [el, name] of parts) if (el) el.style.viewTransitionName = name;
  document.documentElement.dataset.dsCarrying = '';
  marked = { href: new URL(href, location.href).href, clear: () => { for (const [el] of parts) if (el) el.style.viewTransitionName = ''; delete document.documentElement.dataset.dsCarrying; marked = undefined; } };
}

/** Waits for the page the router draws. Too slow, and it is an ordinary link. */
const drawn = (title: string) => new Promise<boolean>((done) => {
  const by = performance.now() + 600;
  const look = () => { if ([...document.querySelectorAll('.ds-article-top > h1')].some((h) => h.textContent === title) || [...document.querySelectorAll('.ds-gallery')].some((g) => g.getAttribute('aria-label') === title)) done(true); else if (performance.now() > by) done(false); else setTimeout(look, 16); };
  look();
});

/** Call it as a card is pressed. go is the router's, if there is one. True means that it has opened the page itself. */
export function carry(card: HTMLElement, href: string, title: string, go: ((href: string) => void) | undefined): boolean {
  if (!('startViewTransition' in document) || !moves(card)) return false;
  mark(card, href);
  if (!go) { listen(); return false; }
  const run = document.startViewTransition({
    types: [type],
    update: async () => { go(href); const there = await drawn(title); marked?.clear(); if (!there) run.skipTransition(); },
  });
  run.ready.then(pace).catch(() => {});
  return true;
}
/** The page has to be told before it opens, so this runs as soon as the card is there. */
export const ready = () => { if (typeof window !== 'undefined') listen(); };
/** A plain press on a link inside a card takes the picture and the title along. Any other press is the browser's. */
export function carried(e: MouseEvent<HTMLAnchorElement>, href: string, title: string, go: ((href: string) => void) | undefined) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !href.startsWith('/') || href.startsWith('//')) return;
  if (carry(e.currentTarget.closest('article')!, href, title, go)) e.preventDefault();
}
