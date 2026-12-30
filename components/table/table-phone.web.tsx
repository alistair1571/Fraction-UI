'use client';
import { useId, useState } from 'react';
import { Glyph } from '../icon/icon.web';
import { DetailsList } from '../details-list/details-list.web';
import { InlineEdit } from '../inline-edit/inline-edit.web';
import { ListRow } from '../list-row/list-row.web';
import type { ListRowProps } from '../list-row/list-row.props';
import { Menu } from '../menu/menu.web';
import { Button } from '../button/button.web';
import { Skeleton } from '../skeleton/skeleton.web';
import { Unfold } from '../shared/unfold.web';
import { drawnIn, places, rawIn, toneIn, totalOf, wayOf, type Row, type TableProps, type Within } from './table.props';
import { Picked } from './picked.web';
import { Tick } from '../checkbox/tick.web';
import type { It } from './use-table';

/** On a phone each row is a ListRow, and a table never scrolls sideways. */
export function TablePhone({ it, label, columns, onSelect, actions, totals, loading, bare, pickOf = 'Choose' }: TableProps & Within & { it: It }) {
  const id = useId();
  const [choosing, setChoosing] = useState(it.count > 0);
  if (loading && !it.list.length) return <div className="ds-table"><Skeleton label={label} shape="rows" count={5} /></div>;
  const to = places(columns);
  const now = columns.find((c) => c.id === it.sort?.by);
  const sorts = columns.filter((c) => c.sort !== false);

  const draw = (row: Row, level: number) => {
    const inside = columns.filter((c) => c !== to.title && (to.inside.includes(c) || it.can(c)) || (c === to.title && it.can(c)));
    const opens = row.href !== undefined || !!row.onPress;
    const holds = !opens && (inside.length > 0 || !!row.rows);
    const open = it.isOpen(row.id);
    // A row that goes somewhere cannot also open, so what would be inside is said under the title.
    const facts = { title: it.text(row, to.title) || 'No name', detail: [to.detail, ...(opens ? inside : [])].map((c) => c && it.text(row, c)).filter(Boolean).join(', ') || undefined, value: to.value && (it.text(row, to.value) || undefined), valueDetail: to.valueDetail && (it.text(row, to.valueDetail) || undefined) };
    const tone = to.valueDetail && toneIn(row.cells[to.valueDetail.id]);
    const face = { ...facts, ...(tone ? { valueTone: tone } : {}) } as ListRowProps;
    if (choosing && onSelect && !level) return <li key={row.id} className="ds-list-item"><label className="ds-table-line" data-on={it.chosen.has(row.id) || undefined}><Tick name={`${pickOf} ${facts.title}`} on={it.chosen.has(row.id)} onPress={() => it.choose(row.id)} /><ListRow {...face} /></label></li>;
    return (
      <li key={row.id} className="ds-list-item" data-row>
        {holds ? <button className="ds-table-line" type="button" aria-expanded={open} aria-controls={open ? `${id}-${row.id}` : undefined} onClick={() => it.set(row.id, !open)}><ListRow {...face} /><Glyph name="expand" size="sm" /></button> : <ListRow {...face} {...((row.href !== undefined ? { href: row.href } : row.onPress ? { onPress: row.onPress } : {}) as object)} />}
        {holds && (
          <Unfold open={open}>{() => (
            <div className="ds-table-inside" id={`${id}-${row.id}`}>
              {inside.length > 0 && <div className="ds-table-facts"><DetailsList label={facts.title} items={inside.map((c) => ({ label: c.label, value: it.text(row, c), show: it.can(c) ? <InlineEdit label={c.label} value={rawIn(it.cellOf(row, c))} onSave={(text) => it.save(row, c, text)} /> : drawnIn(row.cells[c.id]) }))} /></div>}
              {row.rows && <ul className="ds-list ds-table-kids" data-dividers role="list" aria-label={facts.title}>{row.rows.map((x) => draw(x, level + 1))}</ul>}
            </div>
          )}</Unfold>
        )}
      </li>
    );
  };
  return (
    <div className="ds-table" data-phone>
      {(sorts.length > 0 || onSelect) && (
        <div className="ds-table-top">
          {sorts.length > 0 ? <Menu label={now ? `By ${now.label.toLowerCase()}` : 'Sort'} look="button" size="sm" items={sorts.map((c) => ({ label: c.label, chosen: c === now, ...(c === now ? { detail: wayOf(c.kind, it.sort!.down) } : {}), onPress: () => it.press(c) }))} /> : <span />}
          {onSelect && <Button size="sm" variant="quiet" label={choosing ? 'Done' : 'Choose'} about={label} onPress={() => { if (choosing) it.clear(); setChoosing(!choosing); }} />}
        </div>
      )}
      <div data-waiting={it.waiting || undefined}><ul className="ds-list" data-dividers role="list" aria-label={label}>{it.list.map((row) => draw(row, 0))}</ul></div>
      {totals && <div className="ds-table-totals"><DetailsList label="Totals" items={columns.filter((c) => totals[c.id] !== undefined).map((c) => ({ label: totalOf(c), value: totals[c.id]! }))} /></div>}
      {onSelect && !bare && <Picked it={it} actions={actions} />}
      <span className="ds-hidden" role="status">{it.said}</span>
    </div>
  );
}
