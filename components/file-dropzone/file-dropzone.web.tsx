'use client';
import { useEffect, useId, useRef, useState, type CSSProperties, type DragEvent, type RefObject } from 'react';
import { Button } from '../button/button.web';
import { IconButton } from '../icon-button/icon-button.web';
import { Glyph } from '../icon/icon.web';
import { Lightbox } from '../lightbox/lightbox.web';
import { Middle } from '../shared/middle.web';
import { shake, useGrow, useMoves } from '../shared/motion.web';
import './file-dropzone.css';
import type { FileDropzoneProps } from './file-dropzone.props';
import { allowedText, endOf, isPicture, news, sizeOf, sort, stateOf, type Row } from './files';

type Look = { id: string; src: string; alt: string; width: number; height: number; large: string };
type Show = (from: HTMLElement, id: string) => void;

function File({ file, onRemove, onRetry, onShow }: { file: Row; onRemove: () => void; onRetry?: (() => void) | undefined; onShow: Show }) {
  const state = stateOf(file);
  // It was seen going, so the tick may draw itself.
  const went = useRef(false);
  if (state !== 'done') went.current = true;
  const opens = state === 'done' && file.href;
  return (
    <li className="ds-file" data-state={state} data-went={went.current || undefined} data-id={file.id} style={{ '--ds-done': state === 'done' ? 1 : file.progress ?? 0 } as CSSProperties}>
      <span className="ds-file-sheet" data-picture={file.src ? true : undefined} aria-hidden={file.src ? undefined : true}>
        {file.src ? <><img src={file.src} alt="" aria-hidden="true" draggable={false} /><img className="ds-file-true" src={file.src} alt="" draggable={false} /></> : endOf(file.name)}
      </span>
      <span className="ds-file-main">
        <span className="ds-file-name"><Middle text={file.name} /></span>
        {state === 'failed' ? <span className="ds-file-error">{file.error}</span> : (
          <span className="ds-file-detail">{[file.size !== undefined && sizeOf(file.size), state === 'going' && `${Math.round(file.progress! * 100)}%`].filter(Boolean).join(', ')}</span>
        )}
        <span className="ds-file-line" {...(state === 'going' ? { role: 'progressbar', 'aria-label': `Sending ${file.name}`, 'aria-valuenow': Math.round(file.progress! * 100) } : {})} />
      </span>
      {opens && (isPicture(file)
        ? <button className="ds-file-open" type="button" aria-label={`Open ${file.name}`} onClick={(e) => onShow(e.currentTarget, file.id)} />
        : <a className="ds-file-open" href={file.href} target="_blank" rel="noopener noreferrer" aria-label={`Open ${file.name} in a new tab`} />)}
      <span className="ds-file-end">
        {state !== 'going' && <span className="ds-file-mark" aria-hidden="true"><Glyph name={state === 'done' ? 'check' : 'error'} /></span>}
        {state === 'failed' && onRetry && <Button size="sm" variant="secondary" label="Try again" about={file.name} onPress={onRetry} />}
        <IconButton size="sm" icon="close" label={`${state === 'going' ? 'Stop' : 'Remove'} ${file.name}`} onPress={onRemove} />
      </span>
    </li>
  );
}

export function FileDropzone({ label, files, onAdd, onRemove, onRetry, accept, maxMb = 10, several = true, hint, error, disabled }: FileDropzoneProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const live = useRef<HTMLDivElement>(null);
  const last = useRef(files);
  const depth = useRef(0);
  const [over, setOver] = useState(false);
  const [near, setNear] = useState(false);
  const [bad, setBad] = useState<string[]>([]);
  const [said, setSaid] = useState('');
  useMoves(list);
  useGrow(live);
  useEffect(() => { const words = news(last.current, files); last.current = files; if (words) setSaid(words); }, [files]);
  // Dragging a file anywhere over the page shows where it can go.
  useEffect(() => {
    if (disabled) return;
    let count = 0;
    const has = (e: globalThis.DragEvent) => !!e.dataTransfer?.types.includes('Files');
    const enter = (e: globalThis.DragEvent) => { if (has(e) && ++count === 1) setNear(true); };
    const leave = (e: globalThis.DragEvent) => { if (has(e) && --count <= 0) { count = 0; setNear(false); } };
    const end = () => { count = 0; setNear(false); };
    window.addEventListener('dragenter', enter);
    window.addEventListener('dragleave', leave);
    window.addEventListener('drop', end, true);
    return () => { window.removeEventListener('dragenter', enter); window.removeEventListener('dragleave', leave); window.removeEventListener('drop', end, true); };
  }, [disabled]);

  const take = (picked: Iterable<globalThis.File>) => {
    const { good, bad } = sort([...picked].map((file) => ({ name: file.name, size: file.size, type: file.type, file })), accept, maxMb, several);
    setBad(bad);
    if (good.length) onAdd(good);
    else if (bad.length && area.current) shake(area.current);
  };
  const drag = {
    onDragEnter: (e: DragEvent) => { e.preventDefault(); if (++depth.current === 1) setOver(true); },
    onDragLeave: () => { if (--depth.current <= 0) { depth.current = 0; setOver(false); } },
    onDragOver: (e: DragEvent) => { e.preventDefault(); e.dataTransfer.dropEffect = disabled ? 'none' : 'copy'; },
    onDrop: (e: DragEvent) => { e.preventDefault(); depth.current = 0; setOver(false); if (!disabled) take(e.dataTransfer.files); },
  };
  const remove = (i: number) => {
    onRemove(files[i]!.id);
    // To the next file, or back to the button when there are none.
    const next = files[i + 1] ?? files[i - 1];
    requestAnimationFrame(() => {
      const rows = [...list.current?.querySelectorAll<HTMLElement>('.ds-file:not([data-leaving])') ?? []];
      (next ? rows[Math.min(i, rows.length - 1)]?.querySelector<HTMLElement>('.ds-icon-button') : area.current?.querySelector<HTMLElement>('.ds-button'))?.focus();
    });
  };
  // The pictures open over the page, and people can go from one to the next.
  const [large, setLarge] = useState<string | null>(null);
  const [looks, setLooks] = useState<Look[]>([]);
  const show: Show = (from, chosen) => {
    const rows = [...from.closest('ul')!.querySelectorAll<HTMLElement>('.ds-file')];
    setLooks(files.filter((f) => stateOf(f) === 'done' && f.href && isPicture(f)).map((f) => {
      const img = rows.find((x) => x.dataset.id === f.id)?.querySelector<HTMLImageElement>('.ds-file-true');
      return { id: f.id, src: f.src!, alt: f.name, width: img?.naturalWidth || 4, height: img?.naturalHeight || 3, large: f.href! };
    }));
    setLarge(chosen);
  };
  const held = !several && files.length > 0;
  const choose = <Button label={held ? 'Replace' : several ? 'Choose files' : 'Choose a file'} variant="secondary" disabled={disabled} onPress={() => input.current?.click()} />;
  return (
    <div className="ds-drop" role="group" aria-labelledby={`${id}-label`} aria-describedby={[hint && `${id}-hint`, `${id}-allowed`, error && `${id}-error`].filter(Boolean).join(' ')} data-invalid={error ? true : undefined} data-off={disabled || undefined}>
      <span className="ds-drop-label" id={`${id}-label`}>{label}</span>
      {hint && <p className="ds-drop-hint" id={`${id}-hint`}>{hint}</p>}
      <div ref={area} className="ds-drop-area" data-held={held || undefined} data-near={near || undefined} data-over={(over && !disabled) || undefined} {...drag}>
        {!held && <span className="ds-drop-icon" aria-hidden="true"><Glyph name="upload" size="lg" /></span>}
        {!several && <ul ref={list} className="ds-files" aria-label={`${label}, ${files.length}`} hidden={!held}>{files.map((f, i) => <File key={f.id} file={f} onRemove={() => remove(i)} onRetry={onRetry && (() => onRetry(f.id))} onShow={show} />)}</ul>}
        <div className="ds-drop-choose">{choose}<span className="ds-drop-allowed" id={`${id}-allowed`}><span className="ds-drop-or">{over ? 'Let go to add' : held ? '' : 'Or drop here. '}</span>{allowedText(accept, maxMb)}</span></div>
        <input ref={input} type="file" hidden tabIndex={-1} multiple={several} accept={accept.map((x) => `.${x}`).join(',')} disabled={disabled} onChange={(e) => { take(e.target.files ?? []); e.target.value = ''; }} />
      </div>
      <div ref={live} className="ds-drop-live" role="status">
        {bad.map((x) => <p key={x} className="ds-drop-error"><Glyph name="error" size="sm" />{x}</p>)}
        {error && <p className="ds-drop-error" id={`${id}-error`}><Glyph name="error" size="sm" />{error}</p>}
      </div>
      {several && <Rows list={list} label={label} files={files} remove={remove} onRetry={onRetry} onShow={show} />}
      {looks.length > 0 && <Lightbox pictures={looks} open={large} onOpen={setLarge} />}
      <span className="ds-hidden" role="status">{said}</span>
    </div>
  );
}

function Rows({ list, label, files, remove, onRetry, onShow }: { list: RefObject<HTMLUListElement | null>; label: string; files: Row[]; remove: (i: number) => void; onRetry?: ((id: string) => void) | undefined; onShow: Show }) {
  const box = useRef<HTMLDivElement>(null);
  useGrow(box);
  return <div ref={box} className="ds-files-box"><ul ref={list} className="ds-files" aria-label={`${label}, ${files.length}`}>{files.map((f, i) => <File key={f.id} file={f} onRemove={() => remove(i)} onRetry={onRetry && (() => onRetry(f.id))} onShow={onShow} />)}</ul></div>;
}
