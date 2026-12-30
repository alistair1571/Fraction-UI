'use client';
import { createContext, useContext, useLayoutEffect, useRef } from 'react';
import { Glyph } from '../icon/icon.web';
import { useAnchor } from '../shared/provider.web';
import { around, refocus } from '../shared/refocus';
import './list-row.css';
import type { ListProps, ListRowProps } from './list-row.props';
import { Swipe } from './swipe.web';

const InList = createContext(false);

export function List({ children, label, dividers = true }: ListProps) {
  // When the row someone is on goes away, focus moves to the row that took its place.
  const on = useRef<{ el: Element; parents: Element[]; index: number } | null>(null);
  useLayoutEffect(() => {
    const was = on.current;
    if (!was || was.el.isConnected) return;
    on.current = null;
    if (!document.activeElement || document.activeElement === document.body) refocus(was.parents, was.index);
  });
  // The whole list may go too, once the rest of the page is in place.
  useLayoutEffect(() => () => {
    const was = on.current;
    queueMicrotask(() => { if (was && !was.el.isConnected && document.activeElement === document.body) refocus(was.parents); });
  }, []);
  // role="list" is spelled out because Safari drops it when bullets are removed.
  return (
    <ul
      className="ds-list"
      role="list"
      aria-label={label}
      data-dividers={dividers || undefined}
      onFocus={(e) => { const parents = around(e.target); const row = parents.find((p) => p.parentElement === e.currentTarget); on.current = { el: e.target, parents, index: row ? [...e.currentTarget.children].indexOf(row) : 0 }; }}
      // Leaving a row that is still there is a choice. A removed one also blurs, and is kept.
      onBlur={(e) => { const el = e.target; queueMicrotask(() => { if (el.isConnected && on.current?.el === el) on.current = null; }); }}
    >
      <InList.Provider value>{children}</InList.Provider>
    </ul>
  );
}

export function ListRow({ title, detail, detailTone = 'muted', value, valueDetail, valueTone = 'muted', leading, trailing, href, onPress, disabled, actions }: ListRowProps) {
  const inList = useContext(InList);
  const anchor = useAnchor(href ?? '');
  const shared = { className: 'ds-row', 'data-off': disabled || undefined };
  const main = (
    <span className="ds-row-main">
      <span className="ds-row-title">{title}</span>
      {detail && <span className="ds-row-detail" data-tone={detailTone}>{detail}</span>}
    </span>
  );
  const content = (
    <>
      {leading}
      <span className="ds-row-body">
        {trailing ? <>{main}{trailing}</> : (
          <span className="ds-row-pair">
            {main}
            {(value || valueDetail) && (
              <span className="ds-row-end">
                {value && <span className="ds-row-value">{value}</span>}
                {valueDetail && <span className="ds-row-detail" data-tone={valueTone}>{valueDetail}</span>}
              </span>
            )}
          </span>
        )}
      </span>
      {href !== undefined && <Glyph name="forward" size="sm" />}
    </>
  );
  const plain = href !== undefined
    ? disabled ? <a {...shared} role="link" aria-disabled="true">{content}</a> : <a {...shared} {...anchor}>{content}</a>
    : onPress ? <button {...shared} type="button" disabled={disabled} onClick={onPress}>{content}</button>
    : <div {...shared}>{content}</div>;
  const row = actions?.length && !disabled ? <Swipe title={title} actions={actions}>{plain}</Swipe> : plain;
  return inList ? <li className="ds-list-item">{row}</li> : row;
}
