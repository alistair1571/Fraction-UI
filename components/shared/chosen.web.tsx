import { useState } from 'react';
import type { IconName } from '../icon/icons';
import { Button } from '../button/button.web';
import type { Size } from './types';
import { Menu } from '../menu/menu.web';
import { Roll } from './roll.web';
import './chosen.css';

export interface Act { label: string; icon?: IconName; tone?: 'negative'; onPress: () => unknown }

/** How many are chosen. The figure rolls, and what is beside it does not move. */
export function Chosen({ count, before, words }: { count: number; before?: string; words: string }) {
  return <span className="ds-chosen" aria-hidden="true">{before && <span>{before}</span>}<Roll text={String(count)} value={count} /><span>{words}</span></span>;
}

/** What can be done to them. While one works the others wait. More than three go in a menu. */
export function Acts({ actions, size = 'sm', onBusy }: { actions: Act[]; size?: Size; onBusy?: (busy: boolean) => void }) {
  const [busy, setBusy] = useState<string>();
  const run = (a: Act) => {
    const got = a.onPress();
    if (!(got instanceof Promise)) return undefined;
    setBusy(a.label);
    onBusy?.(true);
    return got.then(() => {}).finally(() => { setBusy(undefined); onBusy?.(false); });
  };
  const few = actions.length > 3 ? actions.slice(0, 2) : actions;
  const more = actions.slice(few.length);
  return (
    <span className="ds-chosen-acts">
      {few.map((a) => <Button key={a.label} size={size} variant={a.tone ? 'danger' : 'secondary'} label={a.label} {...(a.icon ? { icon: a.icon } : {})} disabled={busy !== undefined && busy !== a.label} onPress={() => run(a)} />)}
      {more.length > 0 && <Menu label="More" size={size} items={more.map((a) => ({ label: a.label, ...(a.icon ? { icon: a.icon } : {}), ...(a.tone ? { tone: a.tone } : {}), disabled: busy !== undefined, onPress: () => { void run(a); } }))} />}
    </span>
  );
}
