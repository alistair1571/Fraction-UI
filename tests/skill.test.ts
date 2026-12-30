import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { specs } from '../specs/index.ts';
import { kebab } from '../scripts/files.ts';
import { jobs } from '../scripts/skill.ts';

const skill = 'dist/skill/fraction';
const made: string[] = [];
afterAll(() => made.forEach((d) => rmSync(d, { recursive: true, force: true })));
const project = (deps: Record<string, string> = {}) => {
  const d = mkdtempSync(join(tmpdir(), 'vellum-'));
  made.push(d);
  writeFileSync(join(d, 'package.json'), JSON.stringify({ dependencies: deps }));
  return d;
};
const run = (script: string, ...args: string[]) => { const r = spawnSync('node', [`${skill}/scripts/${script}.mjs`, ...args], { encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };
const screen = (d: string, code: string, name = 'screen.tsx') => { writeFileSync(join(d, name), code); return run('check', d, name); };

describe('the skill folder', () => {
  it('has a reference for every component, and every file it points to', () => {
    for (const s of specs) expect(existsSync(`${skill}/references/components/${kebab(s.name)}.md`)).toBe(true);
    const md = readFileSync(`${skill}/SKILL.md`, 'utf8');
    for (const [, f] of md.matchAll(/`((?:references|scripts)\/[\w.-]+)`/g)) expect(existsSync(join(skill, f!)), f).toBe(true);
    const front = /^---\nname: fraction\ndescription: (.+)\n---/.exec(md)!;
    expect(front[1]!.length).toBeLessThanOrEqual(1024);
    expect(front[1]).not.toMatch(/[<>]|: /);
  });
  it('sends nobody to install commands that do not work yet', () => {
    for (const f of readdirSync(`${skill}/references/components`)) expect(readFileSync(`${skill}/references/components/${f}`, 'utf8')).not.toMatch(/shadcn|## Installation/);
  });
});

describe('the jobs', () => {
  const names = new Set(specs.map((s) => s.name));
  it.each(jobs)('%s has a skill of its own, and points only at what is there', (id) => {
    const md = readFileSync(`dist/skill/fraction-${id}/SKILL.md`, 'utf8');
    const front = new RegExp(`^---\\nname: fraction-${id}\\ndescription: (.+)\\n---`).exec(md)!;
    expect(front[1]!.length).toBeLessThanOrEqual(1024);
    expect(front[1]).not.toMatch(/[<>]|: /);
    expect(md).not.toContain('{{');
    for (const [, f] of md.matchAll(/<skill>\/([\w./-]+)/g)) expect(existsSync(join(skill, f!)), f).toBe(true);
    expect(readFileSync(`${skill}/SKILL.md`, 'utf8')).toContain(`references/jobs/${id}.md`);
    expect(existsSync(`${skill}/references/jobs/${id}.md`)).toBe(true);
    // A name in code is a component we have, unless the page shows somebody else's.
    if (id !== 'move') for (const [, n] of md.matchAll(/`([A-Z][a-z]+(?:[A-Z][a-z]+)*)`/g)) expect(names.has(n!) || ['List', 'Tab', 'Escape'].includes(n!), n).toBe(true);
  });
});

describe('add', () => {
  it('copies one component with all it needs, on both platforms', () => {
    for (const [deps, platform] of [[{}, 'web'], [{ 'react-native': '1' }, 'native']] as const) {
      const d = project(deps);
      expect(run('add', d, 'Input').code).toBe(0);
      const ds = join(d, 'components/ds');
      expect(existsSync(join(ds, `input/input.${platform}.tsx`))).toBe(true);
      // Every relative import in every copied file leads somewhere.
      for (const f of readdirSync(ds, { recursive: true, encoding: 'utf8' }).filter((x) => /\.tsx?$/.test(x))) {
        for (const [, from] of readFileSync(join(ds, f), 'utf8').matchAll(/(?:from|import) '(\.[^']+)'/g)) {
          const base = join(ds, f, '..', from!);
          expect([base, `${base}.ts`, `${base}.tsx`].some(existsSync), `${f} → ${from}`).toBe(true);
        }
      }
    }
  });
  it('adds to the index once, and keeps what is there', () => {
    const d = project();
    run('add', d, 'Text');
    const index = join(d, 'components/ds/index.ts');
    appendFileSync(index, "export * from './mine';\n");
    run('add', d, 'Card'); run('add', d, 'tray');
    const text = readFileSync(index, 'utf8');
    expect(text).toContain('./mine');
    expect(text.match(/card\.web/g)).toHaveLength(1);
  });
  it('never replaces an edited file unless told to', () => {
    const d = project();
    run('add', d, 'Text');
    const file = join(d, 'components/ds/text/text.css');
    appendFileSync(file, '/* mine */');
    const again = run('add', d, 'Text');
    expect(again.code).toBe(2);
    expect(again.out).toContain('text/text.css');
    expect(readFileSync(file, 'utf8')).toContain('/* mine */');
    expect(run('add', d, 'Text', '--update').code).toBe(0);
    expect(readFileSync(file, 'utf8')).not.toContain('/* mine */');
  });
  it('takes every name it lists, including a component that exports a hook', () => {
    const d = project();
    expect(run('add', d, ...specs.map((s) => s.name)).code).toBe(0);
    expect(readFileSync(join(d, 'components/ds/index.ts'), 'utf8')).toContain('useToast');
  });
  it('copies nothing when a name is wrong, or the folder is not a project', () => {
    const d = project();
    expect(run('add', d, 'Text', 'Hologram').code).toBe(1);
    expect(run('add', d, 'ToastStack').code).toBe(1);
    expect(run('add', d, 'Text', '--to', '../elsewhere').code).toBe(1);
    expect(run('add', d, 'Text', '--dry-run').code).toBe(0);
    expect(existsSync(join(d, 'components'))).toBe(false);
    mkdirSync(join(d, 'empty'));
    expect(run('add', join(d, 'empty'), 'Text').code).toBe(1);
  });
});

describe('check', () => {
  const d = project();
  run('add', d, 'all');
  writeFileSync(join(d, 'index.html'), '<html lang="en" data-theme="vellum"></html>');

  it('gives a project every type our own index gives, once', () => {
    for (const [p, index] of [['web', 'components/index.ts'], ['native', 'components/index.native.ts']] as const) {
      const types = (text: string) => [...text.matchAll(/^export type \{ ([^}]+) \}/gm)].flatMap((m) => m[1]!.split(', '));
      const known = JSON.parse(readFileSync(`${skill}/assets/files.json`, 'utf8'));
      const given = types([...new Set([...known.index[p], ...Object.values<{ index: string[] }>(known[p]).flatMap((x) => x.index)])].join('\n'));
      expect(types(readFileSync(index, 'utf8')).filter((t) => !given.includes(t))).toEqual([]);
      expect(given.filter((t, i) => given.indexOf(t) !== i)).toEqual([]);
    }
  });
  it('passes every example in the specs', () => {
    const all = project();
    run('add', all, 'all');
    writeFileSync(join(all, 'index.html'), '<html lang="en" data-theme="vellum"></html>');
    // One file each and one run, so it stays quick as components are added.
    const files = specs.flatMap((s) => [s.usage, ...s.examples.map((e) => e.code), s.wrong.instead].map((code, i) => [`${s.name}-${i}.tsx`, code] as const));
    for (const [name, code] of files) writeFileSync(join(all, name), code);
    expect(run('check', all, ...files.map(([name]) => name)).out).toMatch(/^OK/);
    writeFileSync(join(all, files[0]![0]), '<button>Go</button>');
    expect(run('check', all, ...files.map(([name]) => name)).out).not.toMatch(/^OK/);
  });
  it('passes layout, tokens, links to a section and comments', () => {
    expect(screen(d, `// was #fff with 12px padding\nconst a = <><Link href="#fees">Fees</Link><div style={{ display: 'grid', width: 320, gap: 0, color: 'var(--color-ink)' }} className="grid grid-cols-2 mx-auto" /></>;`).out).toMatch(/^OK/);
    expect(screen(d, '.page { max-width: 1120px; margin: 0 auto; padding: var(--space-block); font: var(--text-body); color: var(--color-ink); }', 'page.css').out).toMatch(/^OK/);
  });
  it('passes the code in the skill itself', () => {
    for (const f of ['screens', 'stand-in']) for (const [, lang, code] of readFileSync(`${skill}/references/${f}.md`, 'utf8').matchAll(/```(tsx|css)\n([\s\S]*?)```/g)) expect(screen(d, code!, `guide.${lang}`).out, code).toMatch(/^(OK|\nAllowed)/);
    // It starts the checker once for every example, which is slow while other suites run.
  }, 20_000);
  it('allows plain writing in ArticleText, and nowhere else', () => {
    expect(screen(d, `<ArticleText title="June"><h2>Soup</h2><p>It <strong>sold</strong>.</p></ArticleText>`).out).toMatch(/^OK/);
    expect(screen(d, `<ArticleText><p>It sold.</p><button>Go</button></ArticleText>`).out).toContain('raw element (1)');
    expect(screen(d, `<><ArticleText><p>One.</p></ArticleText><p>Two.</p></>`).out).toContain('raw element (1)');
  });
  it('allows what the style allows', () => {
    expect(screen(d, '.a { box-shadow: var(--shadow-overlay); text-shadow: none; backdrop-filter: none; } .b { box-shadow: none; }', 'b.css').out).toMatch(/^OK/);
    expect(screen(d, `<Stack gap={back ? 'block' : 'section'}><A /></Stack>`).out).toMatch(/^OK/);
  });
  it.each([
    ['colour', `<div style={{ color: '#1a2b3c' }} />`], ['colour', `<div style={{ color: 'rgba(0,0,0,.5)' }} />`],
    ['type', `<div style={{ fontSize: 13 }} />`], ['spacing', `<div style={{ marginTop: 12 }} />`], ['spacing', `<Stack gap={12} />`],
    ['corners', `<div style={{ borderRadius: 8 }} />`], ['depth', `<div style={{ boxShadow: '0 1px 2px black' }} />`],
    ['gradient', `<div style={{ background: 'linear-gradient(red, blue)' }} />`], ['tailwind', `<div className="flex bg-blue-500" />`], ['tailwind', `<div className="p-4" />`],
    ['raw element', `<button onClick={go}>Go</button>`], ['raw element', `<h1>Title</h1>`], ['react-native element', `import { View, Text } from 'react-native';`],
    ['other kit', `import { Star } from 'lucide-react';`], ['serif number', `<Text kind="title" level={1}>12 drops today</Text>`], ['emoji', `<Text>Done 🎉</Text>`],
  ])('catches %s: %s', (id, code) => {
    const r = screen(d, code);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`\n${id} (`);
  });
  it('catches the same in CSS', () => {
    const { out } = screen(d, '.a { color: #333; font-size: 13px; padding: 0 12px; border-radius: 8px; box-shadow: 0 1px 2px red; }', 'a.css');
    for (const id of ['colour', 'type', 'spacing', 'corners', 'depth']) expect(out).toContain(`\n${id} (`);
  });
  it('allows an exception only with a reason, and lists it', () => {
    expect(screen(d, `// ds-ignore: partner's logo colour\nconst c = '#ff0000';`).out).toMatch(/Allowed exceptions \(1\)[\s\S]*partner's logo colour/);
    expect(screen(d, `// ds-ignore:\nconst c = '#ff0000';`).code).toBe(1);
  });
  it('notices missing set-up and edited components', () => {
    const e = project();
    expect(run('check', e).out).toContain('not in this project');
    run('add', e, 'Text');
    expect(run('check', e).out).toContain('data-theme="vellum" is not on');
    appendFileSync(join(e, 'components/ds/text/text.css'), '/* mine */');
    expect(run('check', e).out).toContain('text/text.css');
  });
});

const chrome = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].some((p) => p && existsSync(p));
describe('measure and sample', () => {
  const page = (body: string, head = '') => { const d = project(); writeFileSync(join(d, 'p.html'), `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width"><title>Orders</title><style>body{margin:16px;font:16px sans-serif;background:#fff;color:#111}</style>${head}</head><body><main><h1>Orders</h1>${body}</main></body></html>`); return `file://${join(d, 'p.html')}`; };
  it('refuse what is not an address', () => {
    expect(run('measure', 'orders').code).toBe(2);
    expect(run('measure', 'http://localhost', '--only', 'taste').out).toContain('no check called taste');
    expect(run('sample', 'javascript:alert(1)').code).toBe(2);
  });
  it.skipIf(!chrome)('finds each planted fault, and names it', () => {
    const { code, out } = run('measure', page('<div style="width:600px">Wide</div><p style="color:#bbb">Faint</p><p style="width:60px;overflow:hidden;white-space:nowrap">Cut off without a sign</p><button style="width:18px;height:18px;padding:0"></button><a href="#x" class="n">Plain</a><p class="s">Spin</p><div style="cursor:pointer">Fake</div><p style="margin-left:-16px">Against the glass</p><div class="b">One</div><div class="b">Two</div>', '<style>.b{height:60px;border:1px solid #999;border-radius:8px}.n:focus{outline:none}.s{animation:x 1s infinite}@keyframes x{to{transform:rotate(1turn)}}</style>'), '--widths', '360');
    expect(code).toBe(1);
    for (const said of ['Scrolls sideways', '"Faint", 1.9 to 1', 'cut with no sign', 'too small to press', '"Plain" looks the same', 'a button with no name', 'still runs x', '"Fake" looks pressable', '"Against the glass", 0px from the edge', '"Two" sits against']) expect(out).toContain(said);
  }, 60_000);
  it.skipIf(!chrome)('sees words that crowd, styles nobody wears, what a press opens, and a page that changes', () => {
    const { out } = run('measure', page('<button style="min-height:44px;padding:0 16px">More</button><dialog aria-label="Rename"><button style="min-height:44px">Save</button><p style="color:#bbb">Faint inside</p></dialog><div style="height:24px"><p style="margin:0">First words</p><p style="margin:-20px 0 0">Second words</p></div><script>document.querySelector("button").onclick=()=>document.querySelector("dialog").showModal();document.querySelector("h1").textContent="Orders "+Math.random()</script>', '<style>.gone{transition:all 1s}</style>'), '--widths', '360', '--press', 'More');
    expect(out).toContain('"Faint inside", 1.9 to 1');
    expect(out).toContain('"Second words" lies over');
    expect(out).toContain('not the same each time');
    expect(out).not.toContain('.gone');
  }, 60_000);
  it.skipIf(!chrome)('says nothing about a sound page, and drafts a brand from it', () => {
    const at = page('<p>Two to pack.</p><button style="min-height:44px;padding:0 16px;border:0;border-radius:10px;background:#0B1F4B;color:#fff">Pack them</button>');
    expect(run('measure', at, '--widths', '360,1280').out).toContain('OK: nothing found');
    expect(run('sample', at).out).toMatch(/"main": "#0B1F4B"[\s\S]*"corner": 10/);
  }, 60_000);
});
