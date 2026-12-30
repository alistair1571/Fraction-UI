// How a project gets vellum: the registry, llms.txt, the init command and the MCP server. Reads what npm run build wrote.
import { jobs } from '../scripts/skill.ts';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, normalize, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { version } from '../scripts/config.ts';
import { tagsIn } from '../scripts/check.ts';
import { readme } from '../scripts/readme.ts';
import { exportsOf, filesFor, indexFor, kebab } from '../scripts/files.ts';
import { specs } from '../specs/index.ts';
import { isPro } from '../specs/tiers.ts';

const read = (p: string) => readFileSync(p, 'utf8');
const scripts = resolve('dist/skill/fraction/scripts');
const temp = mkdtempSync(join(tmpdir(), 'vellum-'));
afterAll(() => rmSync(temp, { recursive: true, force: true }));
const project = (name: string, more: Record<string, string> = {}) => {
  const at = join(temp, name);
  mkdirSync(at, { recursive: true });
  writeFileSync(join(at, 'package.json'), '{"name":"x"}');
  for (const [f, v] of Object.entries(more)) writeFileSync(join(at, f), v);
  return at;
};

interface Item { name: string; type: string; description: string; dependencies: string[]; registryDependencies?: string[]; files: { path: string; type: string; target: string; content?: string }[] }
describe('registry', () => {
  const list = JSON.parse(read('dist/public/r/registry.json')) as { items: Item[] };
  it('has every component on every platform it runs on, and the themes', () => {
    const wanted = ['theme', 'theme-native', ...specs.filter((s) => !isPro(s.name)).flatMap((s) => [kebab(s.name), ...(s.webOnly ? [] : [`${kebab(s.name)}-native`])])];
    expect(list.items.map((i) => i.name).sort()).toEqual(wanted.sort());
    expect(readdirSync('dist/public/r').filter((f) => f !== 'registry.json').map((f) => f.replace('.json', '')).sort()).toEqual(wanted.sort());
  });
  it('gives each item everything its files import', () => {
    const lost: string[] = [];
    const theme = Object.fromEntries(['theme', 'theme-native'].map((n) => [n, (JSON.parse(read(`dist/public/r/${n}.json`)) as Item).files.map((f) => f.path)]));
    for (const { name } of list.items) {
      const item = JSON.parse(read(`dist/public/r/${name}.json`)) as Item;
      const has = new Set([...item.files.map((f) => f.path), ...theme[name.endsWith('-native') ? 'theme-native' : 'theme']!]);
      for (const f of item.files) {
        // Universal: it needs no components.json only if every file is of this type and says where it goes.
        if (f.type !== 'registry:file' || f.target !== `components/ds/${f.path}` || !f.content) lost.push(`${name}: ${f.path} is not whole`);
        if (/\.tsx?$/.test(f.path)) for (const [, from] of f.content!.matchAll(/(?:from |import |import\()'(\.[^']+)'/g)) {
          const to = normalize(join(f.path, '..', from!));
          if (![to, `${to}.ts`, `${to}.tsx`].some((x) => has.has(x))) lost.push(`${name}: ${f.path} imports ${from}`);
        }
      }
    }
    expect(lost).toEqual([]);
  });
  it('carries the web fonts inside the theme, as a registry holds only text', () => {
    const css = (JSON.parse(read('dist/public/r/theme.json')) as Item).files.find((f) => f.path === 'theme/vellum.css')!.content!;
    expect(css.match(/url\("data:font\/woff2;base64,/g)).toHaveLength(5);
    expect(css).not.toContain('../fonts/');
  });
});

describe('files for agents', () => {
  it('llms.txt names every component and links only to files that are there', () => {
    const text = read('dist/public/llms.txt');
    expect(text).toMatch(/^# Fraction\n\n> /);
    const links = [...text.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]!);
    expect(links.filter((l) => !existsSync(join('dist/public', l)))).toEqual([]);
    expect([...new Set(links.filter((l) => l.startsWith('docs/')))]).toHaveLength(specs.length);
  });
  it('has nothing left to fill in, and no path from a computer in anything given out', () => {
    const inside = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? inside(`${d}/${f.name}`) : /\.(md|json|txt|mjs)$/.test(f.name) ? [`${d}/${f.name}`] : []));
    expect([...inside('dist/public'), ...inside('dist/skill')].filter((f) => /\/Users\/\w|~\/Downloads|<design-system>/.test(read(f)))).toEqual([]);
    for (const f of ['AGENTS.md', 'llms.txt', 'llms-full.txt']) expect(read(`dist/public/${f}`)).not.toMatch(/\{\{\w+\}\}/);
    for (const s of specs) expect(read(`docs/${kebab(s.name)}.md`)).not.toMatch(/\/Users\/|~\//);
  });
});

describe('what people read on GitHub', () => {
  const pages = ['README.md', 'CONTRIBUTING.md', 'SECURITY.md', 'CHANGELOG.md', 'CODE_OF_CONDUCT.md'];
  it('README.md has the numbers and names of now, and real props', () => {
    expect(readme()).toBe(read('README.md'));
    for (const [, code] of read('README.md').matchAll(/```tsx\n([\s\S]*?)```/g)) for (const tag of tagsIn(code!)) {
      const spec = specs.find((s) => s.name === tag.name);
      if (tag.name !== 'DesignSystem') expect(tag.attrs.filter((p) => !spec!.props.some((x) => x.name.split(', ').includes(p))), tag.name).toEqual([]);
    }
  });
  it('names this version, and files that are there', () => {
    for (const page of pages) {
      for (const [, v] of read(page).matchAll(/\/cli\/([\d.]+)/g)) expect(v, page).toBe(version);
      const links = [...read(page).matchAll(/(?:\]\(|srcset="|src="|href=")(?!https?:|#)([^)"]+)/g)].map((m) => m[1]!);
      expect(links.filter((l) => !existsSync(l)), page).toEqual([]);
    }
    expect(read('CHANGELOG.md')).toContain(`## ${version} `);
  });
});

describe('copying by hand', () => {
  it('lists every file that the index and the component need', () => {
    for (const s of specs) for (const p of s.webOnly ? ['web'] as const : ['web', 'native'] as const) {
      const has = filesFor(s.name, p).files.map((f) => f.replace('components/', ''));
      const lost = [...indexFor(s.name, exportsOf(s), p).matchAll(/'\.\/([^']+)'/g)].map((m) => m[1]!).filter((f) => !has.some((h) => h === f || h === `${f}.tsx`));
      expect(lost, `${s.name} on ${p}`).toEqual([]);
    }
  });
});

describe('init', () => {
  const init = (...args: string[]) => spawnSync(process.execPath, [join(scripts, 'init.mjs'), ...args], { encoding: 'utf8' });
  it('keeps what a project has, and does nothing the second time', () => {
    const at = project('kept', { 'AGENTS.md': '# Ours\n\nKeep me.\n', 'CLAUDE.md': '# Claude\n', '.mcp.json': '{"mcpServers":{"other":{"command":"x"}}}' });
    expect(init(at, 'Badge').status).toBe(0);
    expect(read(join(at, 'AGENTS.md'))).toMatch(/^# Ours\n\nKeep me\.\n\n<!-- fraction:start -->/);
    expect(read(join(at, 'AGENTS.md'))).not.toMatch(/\{\{\w+\}\}/);
    expect(read(join(at, 'CLAUDE.md'))).toBe('# Claude\n\n@AGENTS.md\n');
    expect(Object.keys(JSON.parse(read(join(at, '.mcp.json'))).mcpServers)).toEqual(['other', 'fraction']);
    expect(existsSync(join(at, 'components/ds/badge/badge.web.tsx'))).toBe(true);
    const before = ['AGENTS.md', 'CLAUDE.md', '.mcp.json', '.cursor/mcp.json'].map((f) => read(join(at, f)));
    expect(init(at, 'Badge').stdout).toContain('already there');
    expect(['AGENTS.md', 'CLAUDE.md', '.mcp.json', '.cursor/mcp.json'].map((f) => read(join(at, f)))).toEqual(before);
  });
  it('stops before writing anything if a settings file is broken', () => {
    const at = project('broken', { '.mcp.json': '{ oops' });
    expect(init(at).status).toBe(1);
    expect(readdirSync(at).sort()).toEqual(['.mcp.json', 'package.json']);
  });
  it('writes nothing on a dry run', () => {
    const at = project('dry');
    expect(init(at, '--dry-run').stdout).toContain('Would write');
    expect(readdirSync(at)).toEqual(['package.json']);
  });
});

describe('MCP server', () => {
  interface Reply { id: number; result?: { content?: { text: string }[]; isError?: boolean; tools?: { name: string }[]; protocolVersion?: string }; error?: { code: number } }
  let server: ReturnType<typeof spawn>; let id = 0;
  const waiting = new Map<number, (r: Reply) => void>();
  const ask = (method: string, params?: unknown) => new Promise<Reply>((done) => { waiting.set(++id, done); server.stdin!.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`); });
  const call = async (name: string, args: unknown) => { const { result } = await ask('tools/call', { name, arguments: args }); return { text: result!.content![0]!.text, isError: !!result!.isError }; };
  beforeAll(() => {
    server = spawn(process.execPath, [join(scripts, 'mcp.mjs')], { cwd: temp });
    createInterface({ input: server.stdout! }).on('line', (l) => { const r = JSON.parse(l) as Reply; waiting.get(r.id)!(r); });
  });
  afterAll(() => { server.kill(); });

  it('greets, and agrees on a version', async () => {
    expect((await ask('initialize', { protocolVersion: '2025-06-18' })).result!.protocolVersion).toBe('2025-06-18');
    expect((await ask('initialize', { protocolVersion: '1999-01-01' })).result!.protocolVersion).toBe('2025-11-25');
    expect((await ask('nothing/here')).error!.code).toBe(-32601);
  });
    it('points other words only at components that are there', () => {
    const also = /const also = \{([\s\S]*?)\n\};/.exec(read('skill/mcp.mjs'))![1]!;
    expect([...also.matchAll(/'([^']+)'/g)].flatMap((m) => m[1]!.split(' ')).filter((n) => !specs.some((s) => s.name === n) && !isPro(n))).toEqual([]);
  });
  it('has the steps of every job, with the real folder filled in', async () => {
    const { result } = await ask('tools/list');
    expect(result!.tools!.map((t) => t.name)).toEqual(['find_components', 'get_component', 'get_guide', 'get_job', 'add_components', 'check_project', 'measure_page', 'sample_site', 'apply_brand']);
    for (const j of jobs) { const { text } = await call('get_job', { job: j }); expect(text).toContain(`is ${resolve('dist/skill/fraction')}`); }
    expect((await call('get_job', { job: '../../SKILL' })).isError).toBe(true);
    expect((await call('measure_page', { address: 'orders' })).isError).toBe(true);
  });
  it('adds to a project and checks it', async () => {
    const at = project('mcp');
    expect(await call('add_components', { project: at, components: ['list row'] })).toMatchObject({ isError: false });
    expect(existsSync(join(at, 'components/ds/list-row/list-row.web.tsx'))).toBe(true);
    expect(await call('check_project', { project: at })).toMatchObject({ isError: false });
    expect((await call('add_components', { project: 'not/full', components: ['Button'] })).isError).toBe(true);
    expect((await call('add_components', { project: at, components: ['--update'] })).isError).toBe(true);
  });
});
