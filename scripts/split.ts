// Takes the whole skill apart into what anyone may have, and what needs a licence key.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { isPro, proJobs } from '../specs/tiers.ts';

export interface Known { exports: string[]; files: string[]; packages: string[]; index: string[] }
interface Manifest { web: Record<string, Known>; native: Record<string, Known>; base: Record<'web' | 'native', { to: string; from: string }[]> }
export const proDir = 'dist/pro';

/** Copies the skills to a folder without any Pro source in them, and puts that source in dist/pro. */
export function splitSkill(to: string): void {
  rmSync(to, { recursive: true, force: true });
  rmSync(proDir, { recursive: true, force: true });
  const main = `${to}/fraction`;
  for (const f of readdirSync('dist/skill').filter((x) => !x.endsWith('.skill'))) if (!proJobs.includes(f.replace('fraction-', ''))) cpSync(`dist/skill/${f}`, `${to}/${f}`, { recursive: true });
  const put = (path: string, text: string) => { mkdirSync(dirname(join(proDir, path)), { recursive: true }); writeFileSync(join(proDir, path), text); };
  // In the public repository they are not here to begin with.
  for (const j of proJobs.filter((x) => existsSync(`dist/skill/fraction/references/jobs/${x}.md`))) { put(`jobs/${j}.md`, readFileSync(`dist/skill/fraction/references/jobs/${j}.md`, 'utf8')); rmSync(`${main}/references/jobs/${j}.md`); put(`skills/fraction-${j}.md`, readFileSync(`dist/skill/fraction-${j}/SKILL.md`, 'utf8')); }

  const all = JSON.parse(readFileSync(`${main}/assets/files.json`, 'utf8')) as Manifest;
  const free = new Set<string>();
  for (const p of ['web', 'native'] as const) { for (const f of all.base[p]) free.add(f.to); for (const [n, k] of Object.entries(all[p])) if (!isPro(n)) for (const f of k.files) free.add(f); }
  const source = (f: string) => readFileSync(`dist/skill/fraction/assets/components/${f}`, 'utf8');
  const open: Record<string, unknown> = { ...all, proJobs };
  for (const p of ['web', 'native'] as const) open[p] = Object.fromEntries(Object.entries(all[p]).map(([n, k]) => {
    if (!isPro(n)) return [n, k];
    put(`source/${p}/${n}.json`, JSON.stringify({ ...k, source: Object.fromEntries(k.files.map((f) => [f, source(f)])) }));
    return [n, { pro: true, exports: k.exports, files: [], packages: [], index: [] }];
  }));
  writeFileSync(`${main}/assets/files.json`, JSON.stringify(open, null, 1));
  const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
  const at = `${main}/assets/components`;
  for (const f of walk(at)) if (!free.has(f.slice(at.length + 1))) rmSync(f);
  for (const d of readdirSync(at)) if (existsSync(`${at}/${d}`) && !d.includes('.') && !walk(`${at}/${d}`).length) rmSync(`${at}/${d}`, { recursive: true });
}
