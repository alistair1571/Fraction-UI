'use client';
import { useCallback, useId, useMemo, useRef, useState } from 'react';
import { Glyph } from '../icon/icon.web';
import { Menu } from '../menu/menu.web';
import { Glide } from '../shared/glide.web';
import { Spinner } from '../shared/spinner.web';
import { linesOf, useOpen, type Line } from '../shared/branches';
import { useTree } from '../shared/tree.web';
import { Unfold } from '../shared/unfold.web';
import './tree-view.css';
import { above, iconOf, placesFor, type Item, type TreeViewProps } from './tree-view.props';
import { useTreeMoves } from './use-tree-moves';

export function TreeView({ label, items, current, onOpen, onFetch, onMove }: TreeViewProps) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState<string[]>([]);
  const [missed, setMissed] = useState<string[]>([]);
  const [near, setNear] = useState<string>();
  const holds = useMemo(() => above(items, current) ?? [], [items, current]);
  const { isOpen, set } = useOpen(useCallback((x: string) => holds.includes(x), [holds]));
  const lines = linesOf(items, (x) => x.id, (x) => x.items, isOpen);
  const byId = new Map(lines.map((x) => [x.id, x]));

  const fetch = (x: string) => {
    if (!onFetch || busy.includes(x)) return;
    setBusy((was) => [...was, x]);
    setMissed((was) => was.filter((y) => y !== x));
    // It stays open and says so. Closing it and opening it again asks once more.
    void onFetch(x).catch(() => setMissed((was) => [...was, x])).finally(() => setBusy((was) => was.filter((y) => y !== x)));
  };
  const turn = (x: string, open: boolean) => { set(x, open); if (open && byId.get(x)?.item.items === null) fetch(x); };
  const press = (x: Line<Item>) => { if (x.open === undefined) onOpen(x.id); else turn(x.id, !x.open); };
  const tree = useTree(box, { lines, textOf: (x) => x.item.label, set: turn, press, start: current });
  const moves = useTreeMoves(box, { items, onMove, isOpen, open: (x) => turn(x, true) });

  const draw = (list: Item[]) => list.map((item) => {
    const line = byId.get(item.id) ?? { id: item.id, item, level: 0, pos: 1, of: 1, parent: null };
    const folder = item.items !== undefined;
    const open = folder && isOpen(item.id);
    const waits = busy.includes(item.id);
    const places = onMove && (tree.here === item.id || near === item.id) ? placesFor(items, item.id) : [];
    return (
      <li key={item.id} role="none">
        <div
          {...tree.row(line)}
          className="ds-tree-line"
          aria-labelledby={`${id}-${item.id}`}
          aria-current={item.id === current ? 'true' : undefined}
          aria-busy={waits || undefined}
          data-over={(moves.over === item.id) || undefined}
          data-away={moves.held === item.id || moves.going === item.id || moves.cut === item.id || undefined}
          onClick={(e) => { if ((e.target as Element).closest('.ds-menu')) return; press(line); }}
          onPointerDown={moves.down(item.id)}
          onPointerEnter={onMove ? () => setNear(item.id) : undefined}
        >
          <span className="ds-tree-turn" data-open={open || undefined}>{waits ? <span className="ds-tree-wait"><Spinner /></span> : folder && <Glyph name="forward" size="sm" />}</span>
          <Glyph name={iconOf(item, open)} />
          <span className="ds-tree-words" id={`${id}-${item.id}`}><span className="ds-tree-name">{item.label}</span>{item.count !== undefined && <span className="ds-tree-count">{item.count}</span>}</span>
          {places.length > 0 && <span className="ds-tree-more"><Menu label="Move to" about={item.label} size="sm" items={places.map((p) => ({ label: p.label, onPress: () => moves.move(item.id, p.id) }))} /></span>}
        </div>
        {folder && <Unfold open={open}>{() => (item.items?.length ? <ul className="ds-tree-in" role="group">{draw(item.items)}</ul> : item.items ? <p className="ds-tree-none">Nothing in here</p> : missed.includes(item.id) ? <p className="ds-tree-none" role="alert">Could not be opened. Close it and open it again to try once more.</p> : null)}</Unfold>}
      </li>
    );
  });
  return (
    <div ref={box} className="ds-tree" data-over={moves.over === null || undefined} data-held={moves.held !== undefined || undefined} onPointerLeave={onMove ? () => setNear(undefined) : undefined} onKeyDown={(e) => {
      const line = (e.target as HTMLElement).dataset.line;
      if (line && moves.keys(e, line)) { e.preventDefault(); return; }
      tree.keys(e);
    }}>
      <Glide on='[aria-current="true"]' />
      <ul className="ds-tree-all" role="tree" aria-label={label}>{draw(items)}</ul>
      <span className="ds-hidden" role="status">{moves.said}</span>
    </div>
  );
}
