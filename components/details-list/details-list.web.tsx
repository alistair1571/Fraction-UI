'use client';
import type { CSSProperties } from 'react';
import { CopyButton } from '../copy-button/copy-button.web';
import '../link/link.css';
import { useAnchor } from '../shared/provider.web';
import { Shown } from '../shared/shown.web';
import './details-list.css';
import { lengths, notSet, type DetailsListProps } from './details-list.props';

function Value({ item }: { item: DetailsListProps['items'][number] }) {
  const anchor = useAnchor(item.href ?? '');
  if (item.show !== undefined) return <>{item.show}</>;
  if (!item.value) return <span className="ds-details-none">{notSet}</span>;
  const words = <Shown text={item.value} />;
  return (
    <>
      {item.href !== undefined ? <a className="ds-link" data-tone="default" {...anchor}>{words}</a> : words}
      {item.copy && <span className="ds-details-copy"><CopyButton look="icon" size="sm" value={item.value} about={item.label} /></span>}
    </>
  );
}

export function DetailsList({ label, items, columns = 1, loading }: DetailsListProps) {
  return (
    <div className="ds-details" role="group" aria-label={label} aria-busy={loading || undefined}>
      {loading && <span className="ds-hidden" role="status">Loading {label}</span>}
      <dl className="ds-details-list" data-columns={columns}>
        {items.map((x, i) => (
          <div key={x.label} className="ds-details-line">
            <dt>{x.label}</dt>
            <dd>{loading ? <span className="ds-details-wait" style={{ '--ds-width': lengths[i % lengths.length] } as CSSProperties} /> : <Value item={x} />}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
