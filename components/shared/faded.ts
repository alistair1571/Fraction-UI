/**
 * Waits for an element's own leaving animation, then runs done. Returns a way to call it off.
 * Anything moving inside it, such as a progress line, is left out, or it would never go.
 * The timer is for a tab in the background, where animations stand still.
 */
export function faded(elements: (Element | null)[], done: () => void): () => void {
  let live = true;
  const end = () => { if (live) { live = false; clearTimeout(timer); done(); } };
  const timer = setTimeout(end, 600);
  void Promise.allSettled(elements.flatMap((el) => el?.getAnimations?.() ?? []).map((m) => m.finished)).then(end);
  return () => { live = false; clearTimeout(timer); };
}
