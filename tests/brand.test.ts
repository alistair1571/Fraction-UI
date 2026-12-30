import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import vellumBrand from '../brands/vellum.json' with { type: 'json' };
import { checkLock } from '../scripts/check.ts';
import { css } from '../scripts/output.ts';
import { foundation, vellum } from '../themes/vellum.ts';
import { brandProblems, changedColours, plain, themeFrom, type Brand } from '../tokens/brand.ts';
import { checkTheme } from '../tokens/check.ts';
import { colorTokens, tokenNames } from '../tokens/contract.ts';

const names = Object.keys(colorTokens);
/** Colours real brands have, and some that are hard on purpose. */
const brands: Brand[] = [
  { name: 'Yellow', colour: { main: '#FFD400' } },
  { name: 'Navy', colour: { main: '#0B1F4B', accent: '#00A3A3', tint: '#E3F2F2', page: '#F7FAFC' }, corner: 14, fonts: { text: { family: 'Inter', weights: { regular: 400, strong: 600 } } } },
  { name: 'Grey', colour: { main: '#777777', ink: '#333333' }, corner: 0 },
  { name: 'Pale', colour: { main: '#F4F4F4', accent: '#FFF3F3' }, chart: ['#FFEEEE', '#EEFFEE', '#EEEEFF', '#FFFFEE', '#EEFFFF'] },
  ...['#FF0000', '#00FF00', '#0000FF', '#FF00FF', '#00FFFF', '#6D28D9', '#16A34A', '#F97316', '#000000', '#FFFFFF'].map((main) => ({ name: main, colour: { main } })),
];

describe('token names', () => {
  it('are all still there', () => expect(checkLock()).toEqual([]));
  it('cannot be taken away or added quietly', () => {
    expect(checkLock({ ...tokenNames(), color: [...names, 'gone'] })).toEqual([expect.stringContaining('gone is locked and is gone')]);
    expect(checkLock({ ...tokenNames(), color: names.slice(1) })).toEqual([expect.stringContaining(`${names[0]} is new`)]);
  });
});

describe('text', () => {
  it('is never set on the root, as every rem is measured from its size', () => {
    const base = readFileSync('components/shared/base.css', 'utf8');
    expect(base.match(/^\[data-theme\] \{[^}]*\}/m)![0]).not.toContain('font:');
  });
  it('grows under a finger, so that a phone does not zoom in on an input', () => {
    expect(css(vellum)).toMatch(/@media \(pointer: coarse\), \(max-width: 599px\) \{[\s\S]*?--text-body: 400 1rem/);
  });
  it('has slanted letters of its own', () => {
    expect(css(vellum).match(/font-style: italic/g)).toHaveLength(2);
  });
});

describe('a brand', () => {
  it.each(brands.map((b) => [b.name, b] as const))('%s can be read in light and dark, and fills every name', (_, b) => {
    expect(brandProblems(b, names)).toEqual([]);
    const t = themeFrom(b, foundation);
    // How far apart the four shades of a chart are depends on its colours alone.
    expect(checkTheme(t).filter((p) => !(b.name === 'Pale' && p.includes('data steps')))).toEqual([]);
    for (const m of ['light', 'dark'] as const) expect(Object.keys(t.color[m]).sort()).toEqual([...names].sort());
    const has = (x: string) => new Set(x.match(/--[\w-]+(?=:)/g));
    expect([...has(css(t))].sort()).toEqual([...has(css(vellum))].sort());
  });
  it('leaves the sizes, spacing and movement alone', () => {
    const t = themeFrom(brands[1]!, foundation);
    for (const k of ['space', 'size', 'border', 'motion'] as const) expect(t[k]).toEqual(vellum[k]);
  });
  it('uses the closest weight a font has', () => {
    const t = themeFrom(brands[1]!, foundation);
    expect([t.text.small.weight, t.text.strong.weight, t.text.heading.weight]).toEqual([400, 400, 600]);
  });
  it('says which colours it had to change, and none of ours but the clay button', () => {
    expect(changedColours(vellumBrand, vellum)).toEqual([expect.stringContaining('the accent button')]);
    expect(changedColours(brands[3]!, themeFrom(brands[3]!, foundation)).length).toBeGreaterThan(1);
  });
  it('can set one token by hand', () => expect(themeFrom({ ...brands[0]!, tokens: { light: { positive: '#0A5A3C' } } }, foundation).color.light.positive).toBe('#0A5A3C'));
  it('takes values as Figma writes them', () => expect(plain({ colour: { $type: 'color', main: { $value: '#112233' } } })).toEqual({ colour: { main: '#112233' } }));
  it('says in words what is wrong', () => {
    const out = brandProblems({ name: '', colour: { main: 'red', colr: '#000000' }, corner: 99 } as never, names).join('\n');
    for (const x of ['name is missing', 'colr is not something', 'like #1A2B3C, and is red', '0 to 24']) expect(out).toContain(x);
    expect(brandProblems({ name: 'Night', colour: { main: '#6D28D9', page: '#101014' } }, names)).toEqual([expect.stringContaining('under dark')]);
  });
});

describe('brand in a project', () => {
  const made: string[] = [];
  afterAll(() => made.forEach((d) => rmSync(d, { recursive: true, force: true })));
  const run = (script: string, ...args: string[]) => { const r = spawnSync('node', [`dist/skill/fraction/scripts/${script}.mjs`, ...args], { encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };
  const project = (deps = {}) => { const d = mkdtempSync(join(tmpdir(), 'brand-')); made.push(d); writeFileSync(join(d, 'package.json'), JSON.stringify({ dependencies: deps })); writeFileSync(join(d, 'mine.json'), JSON.stringify(brands[1])); return d; };

  it('is put on, stays on through an update, and does not read as an edit', () => {
    const d = project(), theme = join(d, 'components/ds/theme/vellum.css');
    expect(run('brand', d, join(d, 'mine.json')).code).toBe(1);
    run('add', d, 'Button');
    const on = run('brand', d, join(d, 'mine.json'));
    expect(on.code, on.out).toBe(0);
    expect(readFileSync(theme, 'utf8')).toContain('--color-action: #0B1F4B');
    const mine = readFileSync(theme, 'utf8');
    expect(run('add', d, 'Card').code).toBe(0);
    expect(run('add', d, 'Card', '--update').code).toBe(0);
    expect(readFileSync(theme, 'utf8')).toBe(mine);
    writeFileSync(join(d, 'index.html'), '<html lang="en" data-theme="vellum"></html>');
    expect(run('check', d).out).toMatch(/^OK[^\n]*\n$/);
    writeFileSync(theme, mine.replace(/ *--color-accent-fill:[^\n]*\n/g, ''));
    expect(run('check', d).out).toContain('Run brand.mjs again');
  }, 20_000);
  it('writes values for an app too, and nothing when the file is wrong', () => {
    const d = project({ 'react-native': '1' });
    run('add', d, 'Button');
    expect(run('brand', d, join(d, 'mine.json')).out).toContain('Inter_400');
    expect(readFileSync(join(d, 'components/ds/theme/vellum.native.ts'), 'utf8')).toContain('"action": "#0B1F4B"');
    expect(existsSync(join(d, 'components/ds/theme/vellum.css'))).toBe(false);
    writeFileSync(join(d, 'bad.json'), '{"name":"x","colour":{}}');
    expect(run('brand', d, join(d, 'bad.json')).out).toContain('Nothing written');
  }, 20_000);
});
