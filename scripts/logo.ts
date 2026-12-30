// Draws the icons in site/icons from the mark in site/brand.ts. Run it by hand after the mark changes: it needs Chrome.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mark, squareBox } from '../site/brand.ts';

const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const at = mkdtempSync(join(tmpdir(), 'fraction-'));
/** The mark on a white tile, as a phone or an old browser cannot change it for dark. */
function png(size: number, room: number, corner = 0): Buffer {
  const page = join(at, 'i.html'), out = join(at, 'i.png');
  writeFileSync(page, `<!doctype html><style>*{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="100%" height="100%" rx="${size * corner}" fill="#fff"/><svg viewBox="${squareBox(room)}"><path d="${mark}"/></svg></svg>`);
  const r = spawnSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--default-background-color=00000000', `--user-data-dir=${join(at, 'c')}`, `--window-size=${size},${size}`, `--screenshot=${out}`, `file://${page}`], { stdio: 'ignore', timeout: 30000 });
  if (r.status !== 0) throw new Error(`Chrome could not draw the ${size} icon`);
  return readFileSync(out);
}
const save = (name: string, x: string | Buffer) => writeFileSync(`site/icons/${name}`, x);

save('icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${squareBox()}"><style>path{fill:#000}@media (prefers-color-scheme:dark){path{fill:#fff}}</style><path d="${mark}"/></svg>\n`);
save('apple-touch-icon.png', png(180, 0.16));
save('icon-192.png', png(192, 0.16, 0.2));
save('icon-512.png', png(512, 0.16, 0.2));

// An .ico is a short list of sizes, then the pictures one after another.
const sizes = [16, 32, 48], pictures = sizes.map((s) => png(s, 0.02, 0.15));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
let from = head.length;
pictures.forEach((p, i) => { const o = 6 + 16 * i; head[o] = sizes[i]!; head[o + 1] = sizes[i]!; head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(p.length, o + 8); head.writeUInt32LE(from, o + 12); from += p.length; });
save('favicon.ico', Buffer.concat([head, ...pictures]));
rmSync(at, { recursive: true, force: true });
console.log('Drew the icons in site/icons');
