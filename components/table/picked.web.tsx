'use client';
import { useRef } from 'react';
import { Acts, Chosen } from '../shared/chosen.web';
import { Fold } from '../shared/fold.web';
import type { TableProps } from './table.props';
import type { It } from './use-table';

/** How many are chosen, and what can be done to them. It rises with the first one. */
export function Picked({ it, actions = [] }: { it: It; actions?: TableProps['actions'] }) {
  const some = it.count > 0;
  // The last number stays while the bar leaves.
  const n = useRef(it.count);
  if (some) n.current = it.count;
  return (
    <div className="ds-table-picked" data-on={some || undefined}>
      <span className="ds-hidden" role="status">{some ? `${it.count} chosen` : ''}</span>
      <Fold open={some}>
        <div className="ds-table-bar">
          <Chosen count={n.current} words="chosen" />
          <Acts actions={actions.map((a) => ({ ...a, onPress: () => it.run(a) }))} />
        </div>
      </Fold>
    </div>
  );
}
