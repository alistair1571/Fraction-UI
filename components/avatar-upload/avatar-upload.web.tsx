'use client';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Avatar } from '../avatar/avatar.web';
import { Button } from '../button/button.web';
import { Dialog } from '../dialog/dialog.web';
import { Glyph } from '../icon/icon.web';
import { play, useGrow } from '../shared/motion.web';
import type { PickedFile } from '../shared/picked';
import { Spinner } from '../shared/spinner.web';
import { Slider } from '../slider/slider.web';
import './avatar-upload.css';
import type { AvatarUploadProps } from './avatar-upload.props';
import { drag, hold, place, side, smallest, square, whole, type Crop, type Shape } from './crop';

interface Opened extends Shape { url: string; img: HTMLImageElement; vector: boolean }
async function open(file: Blob): Promise<Opened | undefined> {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  try { await img.decode(); } catch { URL.revokeObjectURL(url); return undefined; }
  const vector = file.type === 'image/svg+xml';
  return { url, img, vector, width: img.naturalWidth || side, height: img.naturalHeight || side };
}
/** Drawing it again makes it small, and leaves behind where and when it was taken. */
async function draw({ img, width, height }: Opened, crop?: Crop): Promise<PickedFile> {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = side;
  const pen = canvas.getContext('2d')!;
  pen.imageSmoothingQuality = 'high';
  if (crop) { const s = square(crop, { width, height }); pen.drawImage(img, s.x, s.y, s.size, s.size, 0, 0, side, side); }
  else { const w = whole({ width, height }); pen.drawImage(img, w.x, w.y, w.width, w.height); }
  const type = crop ? 'image/jpeg' : 'image/png';
  const file = await new Promise<Blob | null>((done) => { canvas.toBlob(done, type, 0.86); });
  if (!file) throw new Error('This browser could not make the picture');
  return { name: crop ? 'picture.jpg' : 'logo.png', type, size: file.size, file, width: side, height: side };
}

/** The window over the picture. Drag it, use the arrow keys, or pinch and scroll to size it. */
export function Cropper({ src, shape, crop, onCrop }: { src: string; shape: Shape; crop: Crop; onCrop: (crop: Crop) => void }) {
  const window = useRef<HTMLDivElement>(null);
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const now = useRef(crop);
  const hint = useId();
  useEffect(() => { now.current = crop; });
  const set = (next: Crop) => { now.current = next; onCrop(next); };
  const wide = () => window.current!.clientWidth || 1;
  const size = (zoom: number) => set(hold({ ...now.current, zoom: Math.min(4, Math.max(1, zoom)) }, shape));
  // Listened to by hand, because the page must not scroll or zoom at the same time.
  useEffect(() => {
    const el = window.current!;
    const wheel = (e: WheelEvent) => { e.preventDefault(); size(now.current.zoom * Math.exp(-e.deltaY / 300)); };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  });
  const spread = () => { const [a, b] = [...fingers.current.values()]; return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0; };
  const move = (e: PointerEvent) => {
    const was = fingers.current.get(e.pointerId);
    if (!was) return;
    const before = spread();
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (before) size(now.current.zoom * (spread() / before));
    else set(drag(now.current, shape, { x: e.clientX - was.x, y: e.clientY - was.y }, wide()));
  };
  const keys = (e: KeyboardEvent) => {
    const by = wide() / (e.shiftKey ? 5 : 20);
    const to = { ArrowLeft: { x: by, y: 0 }, ArrowRight: { x: -by, y: 0 }, ArrowUp: { x: 0, y: by }, ArrowDown: { x: 0, y: -by } }[e.key];
    if (to) { e.preventDefault(); set(drag(now.current, shape, to, wide())); }
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); size(now.current.zoom + 0.2); }
    else if (e.key === '-') { e.preventDefault(); size(now.current.zoom - 0.2); }
  };
  const at = place(crop, shape);
  const share = (n: number) => `${n * 100}%`;
  const up = (e: PointerEvent) => { fingers.current.delete(e.pointerId); if (!fingers.current.size) delete window.current!.dataset.held; };
  return (
    <div className="ds-crop">
      <div
        ref={window}
        className="ds-crop-window"
        role="application"
        tabIndex={0}
        aria-label="Position of the picture"
        aria-describedby={hint}
        onKeyDown={keys}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); e.currentTarget.dataset.held = ''; fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); }}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <img className="ds-crop-picture" src={src} alt="" draggable={false} style={{ width: share(at.width), height: share(at.height), left: share(at.left), top: share(at.top) }} />
        <span className="ds-crop-round" />
      </div>
      <p className="ds-crop-hint" id={hint}>Drag to move it, or use the arrow keys</p>
      <Slider label="Size" min={1} max={4} step={0.05} show={(n) => `${Math.round(n * 100)}%`} value={crop.zoom} onChange={(n: number) => size(n)} />
    </div>
  );
}

export function AvatarUpload({ name, src, onSave, onRemove, kind = 'person', hint }: AvatarUploadProps) {
  const input = useRef<HTMLInputElement>(null);
  const face = useRef<HTMLSpanElement>(null);
  const live = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState<Opened>();
  const [cropping, setCropping] = useState(false);
  const [crop, setCrop] = useState<Crop>({ x: 0.5, y: 0.5, zoom: 1 });
  // What it will be, once the service agrees. null is no picture.
  const [next, setNext] = useState<{ src: string | null }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [said, setSaid] = useState('');
  useGrow(live);
  useEffect(() => () => { if (opened) URL.revokeObjectURL(opened.url); }, [opened]);
  // A new address from the page replaces the copy shown while it was saved.
  const [seen, setSeen] = useState(src);
  if (src !== seen) { setSeen(src); setNext(undefined); }
  const shown = next ? next.src ?? undefined : src;

  const run = async (to: string | null, work: () => Promise<true | string>, done: string) => {
    setError('');
    setNext({ src: to });
    setBusy(true);
    if (face.current && to) play(face.current, [{ transform: 'scale(0.86)' }, { transform: 'none' }], 'touch');
    let answer: true | string;
    try { answer = await work(); } catch { answer = 'That did not work. Try again'; }
    setBusy(false);
    if (answer === true) { setSaid(done); return; }
    setNext(undefined);
    setError(answer);
  };
  const save = async (from: Opened, cut?: Crop) => {
    let picture: PickedFile;
    try { picture = await draw(from, cut); } catch { setError('That picture could not be read. Choose another'); return; }
    await run(URL.createObjectURL(picture.file!), () => onSave(picture), 'Picture saved');
  };
  const take = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    const got = await open(file);
    if (!got) { setError(`${file.name} is not a picture that can be used`); return; }
    if (!got.vector && Math.min(got.width, got.height) < smallest && kind === 'person') { setError(`That picture is too small. Choose one at least ${smallest} wide`); URL.revokeObjectURL(got.url); return; }
    if (!got.vector && Math.max(got.width, got.height) < smallest) { setError(`That logo is too small. Choose one at least ${smallest} wide`); URL.revokeObjectURL(got.url); return; }
    setOpened(got);
    if (kind === 'organisation') { await save(got); return; }
    setCrop({ x: 0.5, y: 0.5, zoom: 1 });
    setCropping(true);
  };
  const what = kind === 'person' ? 'picture' : 'logo';
  return (
    <div className="ds-portrait" role="group" aria-label={`${what === 'logo' ? 'Logo' : 'Picture'} of ${name}`}>
      <span ref={face} className="ds-portrait-face" data-busy={busy || undefined}>
        <Avatar name={name} kind={kind} size="lg" {...(shown ? { src: shown } : {})} />
        {busy && <span className="ds-portrait-busy"><Spinner /></span>}
      </span>
      <div className="ds-portrait-main">
        <div className="ds-portrait-actions">
          <Button size="sm" variant="secondary" label={shown ? 'Change' : `Add a ${what}`} about={shown ? `${what} of ${name}` : name} disabled={busy} onPress={() => input.current?.click()} />
          {shown && onRemove && <Button size="sm" variant="quiet" label="Remove" about={`${what} of ${name}`} disabled={busy} onPress={() => { void run(null, onRemove, `${what === 'logo' ? 'Logo' : 'Picture'} removed`); input.current?.parentElement?.querySelector<HTMLElement>('.ds-button')?.focus(); }} />}
        </div>
        {hint && <p className="ds-portrait-hint">{hint}</p>}
        <div ref={live} className="ds-portrait-live" role="status">{error && <p className="ds-portrait-error"><Glyph name="error" size="sm" />{error}</p>}</div>
        <span className="ds-hidden" role="status">{said}</span>
      </div>
      <input ref={input} type="file" hidden tabIndex={-1} accept="image/*" onChange={(e) => { void take(e.target.files?.[0]); e.target.value = ''; }} />
      <Dialog open={cropping} onClose={() => setCropping(false)} title="Position your picture" action={{ label: 'Save picture', onPress: () => { setCropping(false); if (opened) void save(opened, crop); } }}>
        {opened && <Cropper src={opened.url} shape={opened} crop={crop} onCrop={setCrop} />}
      </Dialog>
    </div>
  );
}
