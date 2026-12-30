import { useEffect, useRef, type ReactNode } from 'react';
import { Glyph } from '../icon/icon.web';
import { Glide } from './glide.web';
import './options.css';

export interface Item { value: string; label: string; detail?: string | undefined; /** The label with its matching letters marked. */ marked?: ReactNode; on?: boolean; disabled?: boolean | undefined; /** Opens to show more, rather than being an answer. */ more?: boolean | undefined; /** A picture or icon before the words. */ lead?: ReactNode; /** Draws a line above. */ apart?: boolean | undefined }

/** A listbox. Focus stays in the control that opened it, and at is the line that Enter would choose. */
export function Options({ id, name, items, at, onAt, onPick, several }: { id: string; name: string | undefined; items: Item[]; at: number; onAt: (i: number) => void; onPick: (i: number) => void; several?: boolean | undefined }) {
  const active = useRef<HTMLLIElement>(null);
  const first = useRef(true);
  useEffect(() => { active.current?.scrollIntoView?.({ block: first.current ? 'center' : 'nearest' }); first.current = false; }, [at, items.length]);
  return (
    <ul className="ds-options" role="listbox" id={`${id}-list`} aria-label={name} aria-multiselectable={several || undefined}>
      <Glide item on="[data-active]" />
      {items.map((o, i) => (
        <li
          key={o.value}
          ref={i === at ? active : undefined}
          className="ds-option"
          id={`${id}-${i}`}
          role="option"
          aria-selected={!!o.on}
          aria-disabled={o.disabled || undefined}
          data-active={i === at || undefined}
          data-apart={(o.apart && i > 0) || undefined}
          onPointerMove={() => { if (i !== at && !o.disabled) onAt(i); }}
          onClick={() => onPick(i)}
        >
          {o.lead}
          <span className="ds-option-text">
            <span className="ds-option-label" data-marked={o.marked ? true : undefined}>{o.marked ?? o.label}</span>{' '}
            {o.detail && <span className="ds-option-detail">{o.detail}</span>}
          </span>
          {o.on ? <Glyph name="check" /> : o.more && <Glyph name="forward" />}
        </li>
      ))}
    </ul>
  );
}

/** The next line that can be chosen, or -1. */
export const nextFree = (items: { disabled?: boolean | undefined }[], from: number, step: 1 | -1) => { for (let i = from; i >= 0 && i < items.length; i += step) if (!items[i]!.disabled) return i; return -1; };
