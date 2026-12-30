'use client';
import { useEffect, useId, useRef, type KeyboardEvent } from 'react';
import { Button } from '../button/button.web';
import { Glyph } from '../icon/icon.web';
import { useGrow } from '../shared/motion.web';
import { Spinner } from '../shared/spinner.web';
import '../date-picker/date-picker.css';
import './inline-edit.css';
import type { InlineEditProps } from './inline-edit.props';
import { Pick } from './pick.web';
import { useInlineEdit } from './use-inline-edit';

/** With takes, one press on an answer saves it. Otherwise the text becomes a field. */
export function InlineEdit(props: InlineEditProps) {
  return props.takes && props.takes !== 'text' ? <Pick {...props} /> : <Words {...props} />;
}

function Words(props: InlineEditProps) {
  const { label, kind = 'body', placeholder, lines, disabled } = props;
  const id = useId();
  const it = useInlineEdit(props);
  const box = useRef<HTMLDivElement>(null);
  const under = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const back = useRef(false);
  useGrow(under);
  useEffect(() => {
    if (it.editing) { field.current!.focus(); field.current!.select(); } else if (back.current) button.current?.focus();
    back.current = false;
  }, [it.editing]);
  const save = () => { back.current = true; void it.save(); };
  const cancel = () => { back.current = true; it.cancel(); };
  const keys = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancel(); }
    else if (e.key === 'Enter' && e.target === field.current && (!lines || e.metaKey || e.ctrlKey)) { e.preventDefault(); save(); }
  };
  const Tag = kind === 'title' ? 'h1' : kind === 'heading' ? 'h2' : 'div';
  const text = it.shown || placeholder || '';
  const empty = !it.shown || undefined;
  return (
    <div ref={box} className="ds-edit" data-kind={kind} onKeyDown={it.editing ? keys : undefined} onBlur={(e) => { if (it.editing && !e.currentTarget.contains(e.relatedTarget) && document.hasFocus()) it.leave(); }}>
      {it.editing ? (
        // The hidden copy of the text gives the field its height, line for line.
        <div className="ds-edit-box" data-field data-invalid={it.error ? true : undefined} data-text={`${it.draft || placeholder || ''} `}>
          <textarea ref={field} className="ds-edit-field" rows={lines ?? 1} style={{ minHeight: lines && lines > 1 ? `${lines}lh` : undefined }} value={it.draft} placeholder={placeholder} enterKeyHint={lines ? undefined : 'done'} aria-label={label} aria-invalid={it.error ? true : undefined} aria-describedby={it.error ? `${id}-error` : undefined} onChange={(e) => it.type(e.target.value)} />
        </div>
      ) : (
        <Tag className="ds-edit-tag">
          {disabled ? <span className="ds-edit-box" data-empty={empty}>{text}</span> : (
            <button ref={button} className="ds-edit-box" type="button" data-empty={empty} data-saving={it.saving || undefined} aria-label={`Edit ${label.charAt(0).toLowerCase()}${label.slice(1)}, ${text || 'empty'}`} onClick={it.edit}>
              {/* The last word and the pencil stay together. */}
              <span className="ds-edit-text">{text}</span><span className="ds-edit-mark">&#8288;{it.saving ? <Spinner /> : <Glyph name="edit" size="sm" />}</span>
            </button>
          )}
        </Tag>
      )}
      <div ref={under} className="ds-edit-under">
        {it.editing && (
          <div className="ds-edit-end">
            <span role="alert">{it.error && <span className="ds-edit-error" id={`${id}-error`}><Glyph name="error" size="sm" />{it.error}</span>}</span>
            {/* A press here must not count as leaving the field, which would save it. */}
            <span className="ds-edit-buttons" onMouseDown={(e) => e.preventDefault()}>
              <Button size="sm" variant="secondary" label="Cancel" onPress={cancel} />
              <Button size="sm" label="Save" about={label} onPress={save} />
            </span>
          </div>
        )}
      </div>
      <span className="ds-hidden" role="status">{it.saving ? `Saving ${label}` : it.said}</span>
    </div>
  );
}
