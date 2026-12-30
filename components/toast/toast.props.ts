export interface ToastProps {
  message: string;
  several?: (count: number) => string;
  action?: { label: string; onPress: () => void };
}
/** Closes the toast it came from. Does nothing if that one has already gone. */
export type Dismiss = () => void;
/** Milliseconds on screen, without and with something to press. */
export const stay = { words: 5000, action: 10000 };
/** The most at once. */
export const most = 3;

/** One toast. The same thing done again joins it, so it may hold several. */
export interface One { id: number; held: { message: string; undo: (() => void) | undefined }[]; several: ToastProps['several']; label: string | undefined; /** Counts up when its time starts again. */ beat: number; leaving: boolean }
export const wordsOf = (x: One) => (x.held.length > 1 && x.several ? x.several(x.held.length) : x.held[0]?.message ?? '');

let count = 0;
export type Pile = ReturnType<typeof pile>;
/** The toasts that are up, newest first. changed is called after every change. */
export function pile(changed: (list: readonly One[]) => void) {
  let list: One[] = [];
  const set = (next: One[]) => { list = next; changed(list); };
  const edit = (id: number, what: Partial<One>) => set(list.map((x) => (x.id === id ? { ...x, ...what } : x)));
  const leave = (id: number) => { if (list.some((x) => x.id === id && !x.leaving)) edit(id, { leaving: true }); };
  return {
    now: () => list as readonly One[],
    add({ message, several, action }: ToastProps): Dismiss {
      const held = { message, undo: action?.onPress };
      const up = list.filter((x) => !x.leaving);
      // Two are the same thing when they would say the same about two.
      const same = several && up.find((x) => x.several?.(2) === several(2) && x.label === action?.label);
      const id = same ? same.id : ++count;
      if (same) set([{ ...same, held: [...same.held, held], several, beat: same.beat + 1 }, ...list.filter((x) => x !== same)]);
      else {
        // Only one that can be undone is worth keeping behind.
        const gone = [...up.filter((x) => !x.label), ...up.filter((x) => x.label).slice(most - 1)];
        set([{ id, held: [held], several, label: action?.label, beat: 0, leaving: false }, ...list.map((x) => (gone.includes(x) ? { ...x, leaving: true } : x))]);
      }
      return () => {
        const mine = list.find((x) => x.id === id);
        if (!mine?.held.includes(held) || mine.leaving) return;
        if (mine.held.length > 1) edit(id, { held: mine.held.filter((x) => x !== held) }); else leave(id);
      };
    },
    /** Brings back everything it holds, the last one first. */
    undo(id: number) { const one = list.find((x) => x.id === id); if (!one || one.leaving) return; leave(id); for (const x of [...one.held].reverse()) x.undo?.(); },
    leave,
    /** Its way out is over. */
    gone(id: number) { set(list.filter((x) => x.id !== id)); },
  };
}
/** One pile for each place that toasts are drawn in. */
const piles = new WeakMap<object, Pile>();
export function pileFor(place: object, changed: (list: readonly One[], pile: Pile) => void): Pile {
  let own = piles.get(place);
  if (!own) { own = pile((list) => changed(list, own!)); piles.set(place, own); }
  return own;
}
