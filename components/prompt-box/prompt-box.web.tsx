'use client';
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import '../icon-button/icon-button.css';
import { IconButton } from '../icon-button/icon-button.web';
import { Glyph } from '../icon/icon.web';
import { Fold } from '../shared/fold.web';
import { MenuList } from '../shared/menu-list.web';
import { useMentions } from '../shared/mentions.web';
import { useGrow, useMoves } from '../shared/motion.web';
import type { PickedFile } from '../shared/picked';
import './prompt-box.css';
import { back, going, left, type PromptBoxProps } from './prompt-box.props';

const picked = (list: Iterable<File>): PickedFile[] => [...list].map((file) => ({ name: file.name, size: file.size, type: file.type, file }));
const touch = () => window.matchMedia?.('(hover: none) and (pointer: coarse)').matches ?? false;

export function PromptBox({ label, value, onChange, onSend, placeholder, answering = false, onStop, files = [], onFiles, onRemoveFile, accept, choice, mentions, starters, limit, note, disabled }: PromptBoxProps) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const tiles = useRef<HTMLUListElement>(null);
  const chooser = useRef<HTMLInputElement>(null);
  const last = useRef('');
  const now = useRef({ value, onChange, onSend });
  now.current = { value, onChange, onSend };
  const [over, setOver] = useState(false);
  const [queued, setQueued] = useState(false);
  const inside = useRef(0);
  const off = disabled !== undefined;
  const people = useMentions({ field, value, people: off ? undefined : mentions, onChange });
  useGrow(box);
  useMoves(tiles);
  // Where the browser cannot size a field by its words, it is measured.
  useLayoutEffect(() => {
    const el = field.current!;
    if (window.CSS?.supports?.('field-sizing', 'content')) return;
    el.style.height = 'auto';
    if (el.scrollHeight) el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  const count = left(value.length, limit);
  const long = limit !== undefined && value.length > limit;
  const any = !!value.trim() || files.some((f) => !f.error);
  const busy = going(files);
  const ready = any && !long && !off;
  const send = () => {
    if (!ready || answering) return;
    if (busy) { setQueued(true); return; }
    const sent = value;
    if (sent.trim()) last.current = sent;
    let result: void | Promise<boolean | void>;
    const failed = () => { const x = now.current; x.onChange(back(sent, x.value)); };
    try { result = onSend(); } catch (e) { failed(); throw e; }
    onChange('');
    Promise.resolve(result).then((ok) => { if (ok === false) failed(); }, failed);
  };
  const latest = useRef(send);
  latest.current = send;
  // It was asked to go, and the files have now arrived.
  useEffect(() => { if (queued && !busy) { setQueued(false); latest.current(); } }, [queued, busy]);
  const press = () => { if (answering) onStop?.(); else send(); field.current?.focus({ preventScroll: true }); };
  const keys = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229 || people.keys(e)) return;
    if (e.key === 'Enter' && !e.shiftKey && !touch()) { e.preventDefault(); send(); }
    else if (e.key === 'Escape' && answering) { e.preventDefault(); e.stopPropagation(); onStop?.(); }
    else if (e.key === 'ArrowUp' && !value && last.current) { e.preventDefault(); onChange(last.current); }
  };
  const add = (list: Iterable<File>) => { const some = picked(list); if (some.length) onFiles?.(some); };
  const holds = (e: { dataTransfer: DataTransfer }) => !!onFiles && !off && [...e.dataTransfer.types].includes('Files');
  const first = !value && !answering && !off && !!starters?.length;
  const now2 = choice?.options.find((o) => o.value === choice.value);
  return (
    <div className="ds-prompt-around">
      {starters && <Fold open={first}><div className="ds-prompt-starters">{starters.slice(0, 3).map((s) => <button key={s} type="button" onClick={() => { onChange(s); field.current?.focus(); }}>{s}</button>)}</div></Fold>}
      <div
        ref={box}
        className="ds-prompt"
        data-off={off || undefined}
        data-over={over || undefined}
        data-row={!onFiles && !choice ? '' : undefined}
        onClick={(e) => { if (!(e.target as Element).closest('button, input, .ds-popup')) field.current?.focus(); }}
        onDragEnter={(e) => { if (!holds(e)) return; e.preventDefault(); inside.current++; setOver(true); }}
        onDragOver={(e) => { if (holds(e)) e.preventDefault(); }}
        onDragLeave={() => { if (over && --inside.current <= 0) { inside.current = 0; setOver(false); } }}
        onDrop={(e) => { if (!holds(e)) return; e.preventDefault(); inside.current = 0; setOver(false); add(e.dataTransfer.files); field.current?.focus(); }}
      >
        {files.length > 0 && (
          <ul ref={tiles} className="ds-prompt-files" aria-label="Files">
            {files.map((f) => (
              <li key={f.id} className="ds-prompt-file" data-failed={f.error ? '' : undefined}>
                {f.src ? <img src={f.src} alt="" /> : <Glyph name={f.error ? 'error' : 'file'} />}
                <span><span>{f.name}</span>{f.error && <small>{f.error}</small>}</span>
                {onRemoveFile && <IconButton icon="close" size="sm" label={`Remove ${f.name}`} onPress={() => { onRemoveFile(f.id); field.current?.focus(); }} />}
                {f.progress !== undefined && !f.error && <i role="progressbar" aria-label={`Sending ${f.name}`} aria-valuenow={Math.round(f.progress * 100)} aria-valuemin={0} aria-valuemax={100} data-done={f.progress >= 1 || undefined} style={{ transform: `scaleX(${f.progress})` }} />}
              </li>
            ))}
          </ul>
        )}
        <span className="ds-mention-field ds-prompt-words">
          {people.back}
          <textarea
            ref={field} rows={1} value={value} disabled={off} aria-label={label} placeholder={disabled ?? placeholder} aria-describedby={[count && `${id}-count`, note && `${id}-note`].filter(Boolean).join(' ') || undefined} aria-invalid={long || undefined}
            {...people.field}
            enterKeyHint="enter"
            onChange={(e) => onChange(people.typed(e.target.value))}
            onKeyDown={keys}
            onPaste={(e) => { if (onFiles && e.clipboardData.files.length) { e.preventDefault(); add(e.clipboardData.files); } }}
          />
        </span>
        <span className="ds-prompt-end">
          {onFiles && <><IconButton icon="attach" size="sm" label="Add a file" disabled={off} onPress={() => chooser.current?.click()} /><input ref={chooser} type="file" multiple hidden tabIndex={-1} accept={accept?.map((x) => `.${x}`).join(',')} onChange={(e) => { add(e.target.files ?? []); e.target.value = ''; }} /></>}
          {choice && <MenuList align="start" title={choice.label} name={`${choice.label}, ${now2?.label ?? ''}`} items={choice.options.map((o) => ({ label: o.label, ...(o.detail ? { detail: o.detail } : {}), chosen: o.value === choice.value, onPress: () => choice.onChange(o.value) }))}>{(trigger) => <button {...trigger} className="ds-prompt-choice" disabled={off} aria-label={`${choice.label}, ${now2?.label ?? ''}`}><span key={choice.value}>{now2?.label}</span><Glyph name="expand" size="sm" /></button>}</MenuList>}
          {count && <span id={`${id}-count`} className="ds-prompt-count" data-over={long || undefined}>{count}</span>}
          <button type="button" className="ds-prompt-send" data-ready={ready || undefined} data-stop={answering || undefined} aria-label={answering ? 'Stop' : 'Send'} title={answering ? 'Stop' : 'Send'} aria-disabled={(!answering && !ready) || undefined} onClick={press}><Glyph name="send" /><i /></button>
        </span>
        {over && <span className="ds-prompt-drop" aria-hidden="true">Drop to add</span>}
      </div>
      {queued && <p className="ds-prompt-note">It goes as soon as the files are ready</p>}
      {note && !queued && <p id={`${id}-note`} className="ds-prompt-note">{note}</p>}
      {people.list}
      <span className="ds-hidden" role="status">{answering ? 'An answer is coming. Press Stop to end it' : queued ? 'It goes as soon as the files are ready' : long ? count : ''}</span>
    </div>
  );
}
