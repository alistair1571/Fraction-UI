import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as Press, type RefObject } from 'react';
import { play, shake } from '../shared/motion.web';
import { above, find, placesFor, type Item, type TreeViewProps } from './tree-view.props';

/** Taking hold of a line and letting go of it over a folder, and the same with the keyboard: cut and paste. */
export function useTreeMoves(box: RefObject<HTMLElement | null>, { items, onMove, isOpen, open }: { items: Item[]; onMove: TreeViewProps['onMove']; isOpen: (id: string) => boolean; open: (id: string) => void }) {
  const [held, setHeld] = useState<string>();
  const [over, setOver] = useState<string | null>();
  const [going, setGoing] = useState<string>();
  const [cut, setCut] = useState<string>();
  const [said, setSaid] = useState('');
  const stop = useRef<() => void>(undefined);
  useEffect(() => () => stop.current?.(), []);
  const lines = () => [...(box.current?.querySelectorAll<HTMLElement>('[data-line]') ?? [])];
  const lineOf = (id: string) => lines().find((x) => x.dataset.line === id);

  // When something has moved, what is left closes the gap.
  const places = useRef<{ items: Item[]; at: Map<string, number> }>(undefined);
  useLayoutEffect(() => {
    if (!box.current) return;
    const top = box.current.getBoundingClientRect().top;
    const at = new Map(lines().map((x) => [x.dataset.line!, x.getBoundingClientRect().top - top]));
    const was = places.current;
    places.current = { items, at };
    if (!was || was.items === items) return;
    for (const el of lines()) { const from = was.at.get(el.dataset.line!); const by = from === undefined ? 0 : from - at.get(el.dataset.line!)!; if (Math.abs(by) > 0.5) play(el, [{ transform: `translateY(${by}px)` }, { transform: 'none' }], 'move-fast'); }
  });

  const can = (id: string, into: string | null) => placesFor(items, id).some((x) => x.id === into);
  const move = (id: string, into: string | null) => {
    if (!onMove || !can(id, into)) return;
    const name = find(items, id)?.label ?? '';
    const where = into === null ? 'the top level' : find(items, into)?.label ?? '';
    setCut(undefined);
    setGoing(id);
    setSaid(`Moving ${name} to ${where}`);
    const back = () => { setSaid(`${name} could not be moved`); requestAnimationFrame(() => { const el = lineOf(id); if (el) shake(el); }); };
    void onMove(id, into).then((ok) => { if (ok === false) back(); else setSaid(`${name} is now in ${where}`); }, back).finally(() => setGoing(undefined));
  };

  const down = (id: string) => (e: Press<HTMLElement>) => {
    // A finger scrolls the page. On touch, Move to is in the menu.
    if (!onMove || e.button || e.pointerType === 'touch' || (e.target as Element).closest('button')) return;
    const start = { x: e.clientX, y: e.clientY };
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    let copy: HTMLElement | undefined;
    let into: string | null | undefined;
    let wait: ReturnType<typeof setTimeout> | undefined;
    const aim = (m: PointerEvent) => {
      const at = document.elementFromPoint(m.clientX, m.clientY);
      const line = at?.closest<HTMLElement>('[data-line]');
      let next: string | null | undefined;
      if (box.current?.contains(at)) { const x = line && find(items, line.dataset.line!); next = !x ? null : x.items !== undefined ? x.id : above(items, x.id)?.at(-1) ?? null; }
      if (next !== undefined && !can(id, next)) next = undefined;
      if (next === into) return;
      into = next;
      setOver(next);
      clearTimeout(wait);
      if (next && !isOpen(next)) wait = setTimeout(() => open(next), 700);
    };
    const go = (m: PointerEvent) => {
      if (!copy) {
        if (Math.hypot(m.clientX - start.x, m.clientY - start.y) < 5) return;
        copy = el.cloneNode(true) as HTMLElement;
        for (const x of [copy, ...copy.querySelectorAll('*')]) for (const n of ['id', 'role', 'data-line', 'tabindex']) x.removeAttribute(n);
        copy.classList.add('ds-tree-held');
        copy.setAttribute('aria-hidden', 'true');
        Object.assign(copy.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px` });
        // Inside the tree, so it has the theme's colours.
        box.current!.append(copy);
        setHeld(id);
      }
      copy.style.transform = `translate(${m.clientX - start.x}px, ${m.clientY - start.y}px)`;
      aim(m);
    };
    const end = (keep: boolean) => {
      clearTimeout(wait);
      removeEventListener('pointermove', go); removeEventListener('pointerup', up); removeEventListener('pointercancel', off); removeEventListener('keydown', key, true);
      stop.current = undefined;
      if (!copy) return;
      const ghost = copy;
      const quiet = (c: Event) => { c.preventDefault(); c.stopPropagation(); };
      addEventListener('click', quiet, { capture: true, once: true });
      setTimeout(() => removeEventListener('click', quiet, true));
      setHeld(undefined);
      setOver(undefined);
      const done = keep && into !== undefined;
      const to = done ? (into ? lineOf(into) : box.current)?.getBoundingClientRect() : r;
      const run = to && play(ghost, [{ transform: ghost.style.transform, opacity: 1 }, { transform: `translate(${to.left - r.left}px, ${to.top - r.top}px)${done ? ' scale(0.8)' : ''}`, opacity: done ? 0 : 1 }]);
      if (run) run.finished.finally(() => ghost.remove()).catch(() => {}); else ghost.remove();
      if (done) move(id, into!);
    };
    const up = () => end(true);
    const off = () => end(false);
    const key = (k: KeyboardEvent) => { if (k.key === 'Escape' && copy) { k.preventDefault(); k.stopPropagation(); end(false); } };
    addEventListener('pointermove', go); addEventListener('pointerup', up); addEventListener('pointercancel', off); addEventListener('keydown', key, true);
    stop.current = off;
  };
  /** True when the key was one of these. */
  const keys = (e: { key: string; metaKey: boolean; ctrlKey: boolean }, id: string): boolean => {
    if (!onMove) return false;
    if (e.key === 'Escape' && cut) { setCut(undefined); setSaid('Not moved'); return true; }
    if (!(e.metaKey || e.ctrlKey)) return false;
    if (e.key === 'x') { setCut(id); setSaid(`${find(items, id)?.label}, cut. Paste it on a folder.`); return true; }
    if (e.key === 'v' && cut) { const x = find(items, id); move(cut, x?.items !== undefined ? id : above(items, id)?.at(-1) ?? null); return true; }
    return false;
  };
  return { held, over, going, cut, said, down, keys, move };
}
