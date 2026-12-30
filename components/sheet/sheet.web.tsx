'use client';
import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { Button } from '../button/button.web';
import { Glyph } from '../icon/icon.web';
import { IconButton } from '../icon-button/icon-button.web';
import { useHold } from '../shared/hold.web';
import { Modal } from '../shared/modal.web';
import { play, shake } from '../shared/motion.web';
import { Text } from '../text/text.web';
import './sheet.css';
import { leaving, type SheetProps } from './sheet.props';

interface Below { depth: number; panel: RefObject<HTMLDivElement | null> | undefined }
/** The sheet that something is drawn inside. */
const Behind = createContext<Below>({ depth: 0, panel: undefined });

/** The panel on its own, for documentation. */
export function SheetPanel({ id, onClose, title, children, action, loading, error, top, second, asking, onStay, onLeave }: Omit<SheetProps, 'open' | 'unsaved'> & { id: string; /** How often it has been asked. 0 is not at all. */ asking?: number; onStay?: () => void; onLeave?: () => void }) {
  const below = useContext(Behind);
  const panel = useRef<HTMLDivElement>(null);
  const here = useMemo(() => ({ depth: below.depth + 1, panel }), [below.depth]);
  // Over another sheet, that one is set back for as long as this one is open.
  const under = below.panel;
  // An effect, not a layout effect: when both open at once, the first has no element until then.
  useEffect(() => {
    const first = under?.current;
    const el = panel.current!;
    if (!first) return;
    const fit = () => first.style.setProperty('--ds-lift', `${Math.max(0, el.offsetHeight - first.offsetHeight)}px`);
    fit();
    first.dataset.back = '';
    const watch = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(fit);
    watch?.observe(el);
    return () => { watch?.disconnect(); };
  }, [under]);
  // The question takes the place of the buttons. Asked again, it shakes its head.
  const foot = useRef<HTMLDivElement>(null);
  const was = useRef(asking);
  useEffect(() => {
    if (was.current === asking) return;
    was.current = asking;
    const el = foot.current;
    if (!el) return;
    if (asking === 1 || !asking) play(el.firstElementChild!, [{ opacity: 0 }, { opacity: 1 }], 'effect'); else shake(el);
    if (asking) el.querySelector('button')?.focus();
  }, [asking]);
  const body = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const from = useRef<number>(undefined);
  const [more, setMore] = useState({ above: false, below: false });
  const look = () => {
    const el = body.current;
    // It may be gone just before the watch on it ends.
    if (!el) return;
    const next = { above: el.scrollTop > 0, below: el.scrollTop + el.clientHeight < el.scrollHeight - 1 };
    setMore((was) => (was.above === next.above && was.below === next.below ? was : next));
  };
  useEffect(() => {
    look();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(look);
    watch.observe(body.current!);
    watch.observe(inner.current!);
    return () => watch.disconnect();
  }, []);
  // On a phone the title can be dragged down to close. The close button does the same.
  const pull = (e: PointerEvent, done?: boolean) => {
    if (from.current === undefined) return;
    const by = Math.max(0, e.clientY - from.current);
    if (done) from.current = undefined;
    panel.current!.style.setProperty('--ds-pull', done ? '0px' : `${by}px`);
    // The first comes forward as far as this one has been pulled.
    const first = under?.current;
    if (first) { first.toggleAttribute('data-pulled', !done); if (done) first.style.removeProperty('--ds-back'); else first.style.setProperty('--ds-back', String(1 - Math.min(1, by / panel.current!.offsetHeight))); }
    if (done) { panel.current!.removeAttribute('data-pulled'); if (e.type === 'pointerup' && by > panel.current!.offsetHeight / 4) onClose(); }
  };
  return (
    <div ref={panel} className="ds-sheet">
      <div
        className="ds-sheet-head"
        data-line={more.above || undefined}
        onPointerDown={(e) => {
          if (e.pointerType !== 'touch' || loading || innerWidth >= 600 || (e.target as Element).closest('button, a')) return;
          from.current = e.clientY;
          e.currentTarget.setPointerCapture(e.pointerId);
          panel.current!.setAttribute('data-pulled', '');
        }}
        onPointerMove={(e) => pull(e)}
        onPointerUp={(e) => pull(e, true)}
        onPointerCancel={(e) => pull(e, true)}
      >
        <div className="ds-sheet-title" id={id} tabIndex={-1}><Text kind="heading" level={2}>{title}</Text></div>
        <div className="ds-sheet-top">{top}<IconButton icon="close" label="Close" disabled={loading} onPress={onClose} /></div>
      </div>
      <div ref={body} className="ds-sheet-body" onScroll={look}><div ref={inner} className="ds-sheet-inner"><Behind.Provider value={here}>{children}</Behind.Provider></div></div>
      {(action || second || error || !!asking) && (
        <div ref={foot} className="ds-sheet-foot" data-line={more.below || undefined}>
          {!!asking && <div className="ds-sheet-ask"><p id={`${id}-ask`} role="alert">{leaving.ask}</p><div className="ds-sheet-acts"><Button label={leaving.stay} variant="secondary" onPress={() => onStay?.()} /><Button label={leaving.go} variant="danger" onPress={() => onLeave?.()} /></div></div>}
          {!asking && error && <p className="ds-sheet-error" role="alert"><Glyph name="error" />{error}</p>}
          {!asking && (second
            ? <div className="ds-sheet-acts"><Button label={second.label} variant="secondary" disabled={loading} onPress={second.onPress} />{action && <Button label={action.label} loading={loading} onPress={action.onPress} />}</div>
            : action && <Button label={action.label} loading={loading} onPress={action.onPress} />)}
        </div>
      )}
    </div>
  );
}

export function Sheet({ open, unsaved = false, ...rest }: SheetProps) {
  const id = useId();
  const [asking, setAsking] = useState(0);
  const from = useRef<{ focus: Element | null; go?: () => void }>({ focus: null });
  // It starts again each time it opens, and there is nothing to ask once nothing would be lost.
  if (asking && (!open || !unsaved)) setAsking(0);
  const ask = (go?: () => void) => {
    if (rest.loading) return;
    if (!asking) from.current.focus = document.activeElement;
    from.current = { focus: from.current.focus, ...(go ? { go } : {}) };
    setAsking((n) => n + 1);
  };
  const close = () => { if (unsaved && open) ask(); else rest.onClose(); };
  // Back means out of the sheet. A link goes where it says.
  useHold(open && unsaved, (go, by) => ask(by === 'link' ? go : undefined));
  const stay = () => { setAsking(0); (from.current.focus as HTMLElement | null)?.focus?.(); from.current = { focus: null }; };
  const leave = () => { const { go } = from.current; rest.onClose(); go?.(); };
  const { depth, panel } = useContext(Behind);
  useEffect(() => { if (open && depth > 1) console.error('Two Sheets at most. If you need a third, the first should have been a page.'); }, [open, depth]);
  // It comes forward as this one starts to leave, so the two move as one.
  useEffect(() => { if (!open) return; const first = panel?.current; return () => { if (first) { delete first.dataset.back; first.style.removeProperty('--ds-back'); } }; }, [open, panel]);
  return (
    <Modal open={open} side="edge" name={id} {...(rest.loading ? { locked: true } : {})} focus={['field', '.ds-sheet-title']} onClose={close} {...(rest.action && !asking ? { onEnter: rest.action.onPress } : {})}>
      <SheetPanel id={id} {...rest} onClose={close} asking={asking} onStay={stay} onLeave={leave} />
    </Modal>
  );
}
