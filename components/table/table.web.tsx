'use client';
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Glyph } from '../icon/icon.web';
import { play, shake, useMoves } from '../shared/motion.web';
import { useAnchor } from '../shared/provider.web';
import { useNarrow } from '../shared/size.web';
import { useView } from '../shared/view.web';
import './table.css';
import { TablePhone } from './table-phone.web';
import { drawnIn, rawIn, type Column, type Row, type TableProps, type Within } from './table.props';
import { Picked } from './picked.web';
import { Tick } from '../checkbox/tick.web';
import { useTable } from './use-table';

/** What the row does is on its name, and covers the row. */
function Opens({ row, children }: { row: Row; children: ReactNode }) {
  const anchor = useAnchor(row.href ?? '');
  if (row.href !== undefined) return <a className="ds-table-open" {...anchor}>{children}</a>;
  return row.onPress ? <button className="ds-table-open" type="button" onClick={row.onPress}>{children}</button> : children;
}

/** A field in the same place and size as the cell. */
function Field({ start, whole, column, onDone }: { start: string; whole: boolean; column: Column; onDone: (text: string | null, then?: 'down' | 'on' | 'back') => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const over = useRef(false);
  const [text, setText] = useState(start);
  useLayoutEffect(() => { ref.current!.focus({ preventScroll: true }); if (whole) ref.current!.select(); }, [whole]);
  const done = (value: string | null, then?: 'down' | 'on' | 'back') => { if (over.current) return; over.current = true; onDone(value, then); };
  return (
    <input
      ref={ref} className="ds-table-field" aria-label={column.label} value={text} inputMode={column.kind === 'number' ? 'decimal' : undefined} autoComplete="off" onChange={(e) => setText(e.target.value)}
      onBlur={() => { if (document.hasFocus()) done(text); }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.nativeEvent.isComposing) return;
        const then = e.key === 'Enter' ? 'down' : e.key === 'Tab' ? (e.shiftKey ? 'back' : 'on') : undefined;
        if (e.key === 'Escape') { e.preventDefault(); done(null); } else if (then) { e.preventDefault(); done(text, then); }
      }}
    />
  );
}

const lengths = ['62%', '44%', '70%', '52%', '38%'];

export function Table(props: TableProps) { return <Grid {...props} />; }

export function Grid(props: TableProps & Within) {
  const { bare, pickAll = 'Choose all', pickOf = 'Choose', still, label, columns, rows, onSelect, onEdit, actions, totals, size = 'md', loading, empty } = props;
  const id = useId();
  const it = useTable(props);
  const small = useNarrow();
  const box = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLTableSectionElement>(null);
  const mark = useRef<HTMLSpanElement>(null);
  const [wide, setWide] = useState(false);
  const [at, setAt] = useState({ r: 0, c: 0 });
  const [edit, setEdit] = useState<{ id: string; column: string; start: string; whole: boolean }>();
  const go = useRef(false);
  const { lines } = it;
  const view = useView(body, lines.length, lines.length > 100);
  useMoves(body, { of: still ? '[data-none]' : 'tr[data-row]', way: 'none' });

  // It scrolls sideways only when it has to. Then it also scrolls down in its own place, so the names of the columns can stay.
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const look = () => setWide(el.scrollWidth > el.clientWidth + 1);
    const watch = new ResizeObserver(look);
    watch.observe(el);
    if (el.firstElementChild) watch.observe(el.firstElementChild);
    return () => watch.disconnect();
  }, [small, loading, rows.length === 0]);

  // One tile follows the pointer down the rows.
  const over = (row: HTMLElement | null) => {
    const el = mark.current;
    if (!el) return;
    if (!row) { delete el.dataset.here; return; }
    const first = el.dataset.here === undefined;
    if (first) el.style.transition = 'none';
    el.style.transform = `translateY(${row.offsetTop}px)`;
    el.style.height = `${row.offsetHeight}px`;
    if (first) { void el.offsetWidth; el.style.transition = ''; el.dataset.here = ''; }
  };

  const cell = (r: number, c: number) => box.current?.querySelector<HTMLElement>(`[data-cell="${r}:${c}"]`);
  /** What takes focus in a cell: the thing to press in it, or the cell itself. */
  const inside = (el: HTMLElement | null | undefined) => (el?.matches('[data-edit]') ? el : el?.querySelector<HTMLElement>('button, a, input') ?? el);
  const first = onSelect ? -1 : 0;
  const move = (r: number, c: number) => { const next = { r: Math.max(0, Math.min(lines.length - 1, r)), c: Math.max(first, Math.min(columns.length - 1, c)) }; view.show(next.r); go.current = true; setAt(next); };
  useLayoutEffect(() => {
    if (!go.current) return;
    const el = inside(cell(at.r, at.c));
    if (!el) return;
    go.current = false;
    el.focus({ preventScroll: true });
    el.closest('td, th')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  });
  // Only one thing in the grid is a Tab stop.
  useLayoutEffect(() => {
    if (!onEdit) return;
    for (const el of body.current?.querySelectorAll<HTMLElement>('[data-cell]') ?? []) { const to = inside(el); if (to) to.tabIndex = el.dataset.cell === `${at.r}:${at.c}` ? 0 : -1; }
  });
  const begin = (row: Row, c: Column, typed?: string) => setEdit({ id: row.id, column: c.id, start: typed ?? rawIn(it.cellOf(row, c)), whole: typed === undefined });
  const keys = (e: KeyboardEvent<HTMLElement>) => {
    const where = (e.target as HTMLElement).closest<HTMLElement>('[data-cell]')?.dataset.cell?.split(':').map(Number);
    if (!where || e.altKey) return;
    const [r, c] = where as [number, number];
    const line = lines[r];
    const column = columns[c];
    const far = e.metaKey || e.ctrlKey;
    const to = { ArrowDown: [r + 1, c], ArrowUp: [r - 1, c], ArrowRight: [r, c + 1], ArrowLeft: [r, c - 1], Home: [far ? 0 : r, first], End: [far ? lines.length - 1 : r, columns.length - 1], PageDown: [r + 10, c], PageUp: [r - 10, c] }[e.key];
    if (to) { e.preventDefault(); move(to[0]!, to[1]!); return; }
    if (!line || !column || !it.can(column) || far) return;
    if (e.key === 'Enter' || e.key === 'F2') { e.preventDefault(); begin(line.item, column); }
    else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); begin(line.item, column, ''); }
    else if (e.key.length === 1) { e.preventDefault(); begin(line.item, column, e.key); }
  };
  /** The next cell across that can be changed, then the next row. */
  const across = (r: number, c: number, by: 1 | -1) => {
    for (let n = r * columns.length + c + by; n >= 0 && n < lines.length * columns.length; n += by) if (it.can(columns[n % columns.length]!)) return { r: Math.floor(n / columns.length), c: n % columns.length };
    return { r, c };
  };
  const finish = (row: Row, column: Column, r: number, c: number) => (text: string | null, then?: 'down' | 'on' | 'back') => {
    setEdit(undefined);
    if (text !== null) void it.save(row, column, text).then((ok) => { const el = cell(r, c)?.firstElementChild; if (el && ok !== true) shake(el); else if (el) play(el, [{ backgroundColor: 'var(--color-sunken)' }, { backgroundColor: 'transparent' }], 'effect-slow', 3); });
    if (then === 'down') move(r + 1, c); else if (then) { const next = across(r, c, then === 'on' ? 1 : -1); move(next.r, next.c); const l = lines[next.r]; if (l && (next.r !== r || next.c !== c)) begin(l.item, columns[next.c]!); } else if (text === null) move(r, c);
  };

  if (!loading && !rows.length && empty !== undefined) return <div className="ds-table">{empty}</div>;
  if (small) return <TablePhone {...props} it={it} />;
  const side = (c: Column) => ({ 'data-kind': c.kind, 'data-width': c.width });
  const span = columns.length + (onSelect ? 1 : 0);
  return (
    <div className="ds-table" data-size={size} data-wide={wide || undefined}>
      <div ref={box} className="ds-table-scroll" {...(wide ? { role: 'region', tabIndex: 0, 'aria-label': `${label}, scrolls sideways` } : {})}>
        <table className="ds-table-grid" aria-label={label} role={onEdit ? 'grid' : undefined} aria-busy={loading || it.waiting || undefined} aria-rowcount={lines.length > 100 ? lines.length + 1 : undefined}>
          <thead>
            <tr>
              {onSelect && <th className="ds-table-pick" scope="col">{!loading && <Tick name={pickAll} on={it.all} mixed={it.count > 0 && !it.all} onPress={it.chooseAll} />}{loading && <span className="ds-hidden">Choose</span>}</th>}
              {columns.map((c) => {
                const on = it.sort?.by === c.id;
                return (
                  <th key={c.id} scope="col" {...side(c)} aria-sort={on ? (it.sort!.down ? 'descending' : 'ascending') : undefined}>
                    {c.sort === false || loading ? c.label : <button className="ds-table-sort" type="button" data-on={on || undefined} data-down={(on && it.sort!.down) || undefined} onClick={() => it.press(c)}><span>{c.label}</span><Glyph name="send" size="sm" /></button>}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody ref={body} data-waiting={it.waiting || undefined} onKeyDown={onEdit ? keys : undefined} onFocus={onEdit ? (e) => { const w = (e.target as HTMLElement).closest<HTMLElement>('[data-cell]')?.dataset.cell?.split(':').map(Number); if (w && (w[0] !== at.r || w[1] !== at.c)) setAt({ r: w[0]!, c: w[1]! }); } : undefined} onPointerOver={(e) => { if (e.pointerType === 'touch') return; over((e.target as Element).closest<HTMLElement>('tr[data-near]')); }} onPointerLeave={() => over(null)}>
            {loading && !rows.length ? lengths.map((w, i) => <tr key={i}>{Array.from({ length: span }, (_, k) => <td key={k} {...(onSelect && !k ? {} : side(columns[k - (onSelect ? 1 : 0)]!))}><span className="ds-table-wait" style={{ '--ds-width': onSelect && !k ? '100%' : k === (onSelect ? 1 : 0) ? w : '50%' } as never} /></td>)}</tr>) : (
              <>
                {view.before > 0 && <tr aria-hidden="true"><td className="ds-table-gap" colSpan={span} style={{ height: view.before }} /></tr>}
                {lines.slice(view.from, view.to).map(({ item: row, level, open }, i) => {
                  const r = view.from + i;
                  const on = it.chosen.has(row.id);
                  const press = row.href !== undefined || !!row.onPress;
                  return (
                    <tr key={row.id} data-row data-high={r === view.from || undefined} data-near={press || (onSelect && !level) || open !== undefined ? '' : undefined} data-press={press || undefined} data-on={on || undefined} data-level={level || undefined} aria-rowindex={lines.length > 100 ? r + 2 : undefined}>
                      {onSelect && <td className="ds-table-pick" data-cell={`${r}:-1`}>{!level && <Tick name={`${pickOf} ${it.text(row, columns[0]!)}`} on={on} onPress={(far) => it.choose(row.id, far)} />}</td>}
                      {columns.map((c, k) => {
                        const text = it.text(row, c);
                        const can = it.can(c);
                        const problem = it.problem(row, c);
                        const why = `${id}-${r}-${k}`;
                        const words = drawnIn(it.cellOf(row, c)) ?? (text || <span className="ds-table-none"><span aria-hidden="true">–</span><span className="ds-hidden">None</span></span>);
                        const Tag = k ? 'td' : 'th';
                        const editing = edit?.id === row.id && edit.column === c.id;
                        return (
                          <Tag key={c.id} {...(k ? {} : { scope: 'row' })} {...side(c)} data-cell={`${r}:${k}`} data-edit={can || undefined} data-saving={it.saving(row, c) || undefined} aria-invalid={problem ? true : undefined} aria-describedby={problem ? why : undefined} onClick={can && !editing ? () => { setAt({ r, c: k }); begin(row, c); } : undefined}>
                            <span className="ds-table-cell">
                              {!k && it.nested && (
                                <span className="ds-table-step" style={{ '--ds-level': level } as never}>
                                  {level > 0 && <span className="ds-hidden">Level {level + 1}, </span>}
                                  {open !== undefined && <button className="ds-table-turn" type="button" aria-expanded={open} aria-label={`What is in ${text}`} onClick={() => it.set(row.id, !open)}><Glyph name="forward" size="sm" /></button>}
                                </span>
                              )}
                              {editing ? <><span className="ds-table-under">{words}</span><Field start={edit.start} whole={edit.whole} column={c} onDone={finish(row, c, r, k)} /></> : k ? words : <Opens row={row}>{words}</Opens>}
                            </span>
                            {problem && !editing && <span className="ds-table-problem" id={why} role="alert">{problem}</span>}
                          </Tag>
                        );
                      })}
                    </tr>
                  );
                })}
                {view.after > 0 && <tr aria-hidden="true"><td className="ds-table-gap" colSpan={span} style={{ height: view.after }} /></tr>}
              </>
            )}
          </tbody>
          {totals && !loading && <tfoot><tr>{onSelect && <td />}{columns.map((c, k) => (k ? <td key={c.id} {...side(c)}>{totals[c.id]}</td> : <th key={c.id} scope="row"><span className="ds-table-cell">{it.nested && <span className="ds-table-step" />}{totals[c.id] ?? 'Total'}</span></th>))}</tr></tfoot>}
        </table>
        <span ref={mark} className="ds-table-mark" aria-hidden="true" />
      </div>
      {onSelect && !bare && <Picked it={it} actions={actions} />}
      <span className="ds-hidden" role="status">{loading ? `Loading ${label}` : it.said}</span>
    </div>
  );
}
