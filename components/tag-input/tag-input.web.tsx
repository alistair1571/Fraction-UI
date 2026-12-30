'use client';
import { useContext, useId, useRef, type CSSProperties } from 'react';
import { FieldContext } from '../form-field/field-context';
import { Glyph } from '../icon/icon.web';
import '../input/input.css';
import { shake, useGrow } from '../shared/motion.web';
import { Tags } from '../shared/tags.web';
import './tag-input.css';
import type { TagInputProps } from './tag-input.props';
import { useTags } from './use-tags';

export function TagInput(props: TagInputProps) {
  const { value, type = 'text', max, label, placeholder = 'Press Enter after each', disabled } = props;
  const field = useContext(FieldContext);
  const own = useId();
  const box = useRef<HTMLDivElement>(null);
  const note = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const tags = useTags(props);
  useGrow(box);
  useGrow(note);
  if (!field && !label) console.error('TagInput needs a FormField around it, or a label.');
  const add = (text: string) => {
    if (!tags.add(text)) return;
    // It is there already. That one answers.
    const there = [...box.current!.querySelectorAll('.ds-tag')].find((x) => x.textContent?.toLowerCase() === text.trim().toLowerCase());
    if (there) shake(there);
  };
  const words = tags.problem ?? (tags.full ? `That is all ${max}. Remove one to add another` : '');
  return (
    <div className="ds-tag-input">
      <div
        ref={box}
        className="ds-input"
        data-tags
        data-invalid={field?.error || tags.problem ? true : undefined}
        data-off={disabled || undefined}
        style={{ '--ds-lines': 5 } as CSSProperties}
        onClick={(e) => { if (!(e.target as Element).closest('button')) input.current?.focus(); }}
      >
        <Tags name="Added" tags={value.map((x) => ({ value: x, label: x, wrong: tags.wrong(x) }))} lit={tags.lit} disabled={disabled} onRemove={(x) => { tags.remove(x); input.current?.focus(); }} onCorrect={(x) => { tags.correct(x); input.current?.focus(); }} />
        <input
          ref={input}
          id={field?.id ?? own}
          className="ds-input-control"
          type="text"
          inputMode={type === 'email' ? 'email' : undefined}
          enterKeyHint="next"
          autoComplete="off"
          autoCapitalize={type === 'email' ? 'none' : undefined}
          autoCorrect="off"
          spellCheck={type === 'text'}
          value={tags.text}
          placeholder={value.length ? undefined : placeholder}
          disabled={disabled}
          aria-label={field ? undefined : label}
          aria-describedby={[field?.describedBy, words && `${own}-note`].filter(Boolean).join(' ') || undefined}
          aria-invalid={field?.error || tags.problem ? true : undefined}
          aria-required={field?.required || undefined}
          onChange={(e) => tags.type(e.target.value)}
          onPaste={(e) => { const text = e.clipboardData.getData('text'); if (/[,;\n\t]/.test(text)) { e.preventDefault(); add(tags.text + text); } }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === 'Enter' && tags.text.trim()) { e.preventDefault(); add(tags.text); }
            else if (e.key === 'Backspace' && tags.back()) e.preventDefault();
          }}
          onBlur={() => { if (tags.text.trim()) tags.add(tags.text); }}
        />
      </div>
      <div ref={note} className="ds-tag-note" id={`${own}-note`}>{words && <p className="ds-tag-words" data-wrong={tags.problem ? true : undefined}>{tags.problem && <Glyph name="error" size="sm" />}{words}</p>}</div>
      <span className="ds-hidden" role="status">{tags.said}</span>
    </div>
  );
}
