import { useRef } from 'react';
import { Glyph } from '../icon/icon.web';
import { Middle } from './middle.web';
import { useMoves } from './motion.web';
import './tags.css';

/** Answers in a field, each with a cross. Its lines flow on into whatever follows, so the place to type comes after the last. */
export function Tags({ name, tags, lit, disabled, onRemove, onCorrect }: { name: string; tags: { value: string; label: string; wrong?: string | undefined }[]; lit?: boolean; disabled?: boolean | undefined; onRemove: (value: string) => void; onCorrect?: (value: string) => void }) {
  const ref = useRef<HTMLUListElement>(null);
  useMoves(ref);
  return (
    <ul ref={ref} className="ds-tags" aria-label={`${name}, ${tags.length}`}>
      {tags.map((x, i) => (
        <li key={x.value} className="ds-tag" data-wrong={x.wrong ? true : undefined} data-lit={(lit && i === tags.length - 1) || undefined}>
          {x.wrong && !disabled
            ? <button className="ds-tag-fix" type="button" aria-label={`${x.label}. ${x.wrong}. Correct it`} onClick={() => onCorrect?.(x.value)}><Glyph name="error" size="sm" /><Middle text={x.label} /></button>
            : <Middle text={x.label} />}
          {!disabled && <button className="ds-tag-remove" type="button" aria-label={`Remove ${x.label}`} onClick={() => onRemove(x.value)}><Glyph name="close" size="sm" /></button>}
        </li>
      ))}
    </ul>
  );
}
