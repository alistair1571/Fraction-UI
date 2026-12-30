const reach = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]';

/** For each open modal, the places around what opened it. */
export const openedFrom = new WeakMap<Element, Element[]>();

/** Remembers where an element sits, so there is somewhere to go if it is removed. */
export const around = (el: Element | null) => {
  const parents: Element[] = [];
  for (let up = el?.parentElement; up && up !== document.body; up = up.parentElement) {
    // Out of a modal, the way back is to what opened it, not to where its code happens to sit.
    const from = openedFrom.get(up);
    if (from) return [...parents, ...from];
    parents.push(up);
  }
  return parents;
};

/** Moves focus near something that has gone, so the keyboard does not start again from the top of the page. */
export function refocus(parents: Element[], index = 0) {
  const near = parents.find((p) => p.isConnected) as HTMLElement | undefined;
  if (!near) return;
  const list = near.closest('.ds-list');
  const rows = list ? [...list.children].map((row) => row.querySelector<HTMLElement>(reach)) : [];
  const next = rows.slice(index).find(Boolean) ?? rows.slice(0, index).reverse().find(Boolean) ?? (list || near.matches('main, body > *') ? null : near.querySelector<HTMLElement>(reach));
  if (next) return next.focus();
  // Nothing to press is left there. The place itself takes focus, with no ring, and Tab carries on from it.
  const place = (list?.parentElement ?? near) as HTMLElement;
  if (!place.hasAttribute('tabindex')) {
    place.tabIndex = -1;
    place.style.outline = '0';
    place.addEventListener('blur', () => { place.removeAttribute('tabindex'); place.style.removeProperty('outline'); }, { once: true });
  }
  place.focus({ preventScroll: true });
}
