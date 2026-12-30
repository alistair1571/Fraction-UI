// The sections of the pages: nothing named that is not there, and nothing said that is not true.
import { skillDir } from '../scripts/skill.ts';
import { mark, project } from '../site/brand.ts';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { kebab } from '../scripts/files.ts';
import { docNames, guidesFor } from '../scripts/guides.ts';
import { changes } from '../site/changelog.ts';
import { repository } from '../scripts/config.ts';
import { buying, foundations, guides } from '../site/nav.ts';
import { specs } from '../specs/index.ts';
import { map } from '../specs/map.ts';
import { blocks, charts, forAi } from '../specs/sections.ts';
import { pro } from '../specs/tiers.ts';
import { vellum } from '../themes/vellum.ts';
import { allTokens } from '../tokens/contract.ts';

/** With those that the public repository leaves out. */
const built = [...new Set([...specs.map((s) => s.name as string), ...pro])];
const here = (f: string) => existsSync(f);
const names = (g: typeof blocks) => g.flatMap((x) => x.items);

describe('sections', () => {
  it('sorts only what is built, and each once', () => {
    const all = [...names(blocks), ...names(charts)];
    expect(all.filter((n) => !built.includes(n))).toEqual([]);
    expect(forAi.filter((n) => !built.includes(n))).toEqual([]);
    expect(all.filter((n, i) => all.indexOf(n) !== i)).toEqual([]);
  });
    it('gives no page the name of a component', () => {
    const taken = new Set(built.map(kebab));
    expect([...guides, ...buying, ...foundations, ...['components', 'blocks', 'screens', 'ai', 'charts'].map((id) => ({ id }))].filter((x) => taken.has(x.id))).toEqual([]);
  });
});

describe('changelog', () => {
  it('names every component once, newest first', () => {
    const said = changes.flatMap((c) => c.items ?? []);
    expect([...said].sort()).toEqual([...built].sort());
    expect(changes.map((c) => c.date)).toEqual(changes.map((c) => c.date).toSorted().reverse());
  });
});

describe('guides', () => {
  const text = guidesFor('anywhere', vellum);
  it('fills in every blank, and names no folder of this computer', () => {
    for (const [name, t] of Object.entries(text)) expect(t, name).not.toMatch(/\{\{\w+\}\}|```add|\/Users\/|~\/Downloads/);
  });
  it('links only to pages there are', () => {
    const pages = new Set([...guides, ...buying, ...foundations, ...specs.map((s) => ({ id: kebab(s.name) }))].map((g) => `${g.id}.html`));
    for (const n of docNames) for (const [, to] of text[n]!.matchAll(/\]\(([^)]+)\)/g)) if (to!.startsWith('/')) expect(existsSync(`dist/public${to}`), to).toBe(true); else if (!to!.startsWith(repository)) expect(pages, `${n} links to ${to}`).toContain(to);
  });
  it('sends nobody to a command or a tool that is not there', () => {
    for (const n of docNames) for (const [, f] of text[n]!.matchAll(/\b([a-z]+\.mjs)\b/g)) expect(existsSync(`dist/skill/fraction/scripts/${f}`), `${n}: ${f}`).toBe(true);
    const server = readFileSync('dist/skill/fraction/scripts/mcp.mjs', 'utf8');
    for (const [, tool] of text['ai']!.matchAll(/^\| `(\w+_\w+)` \|/gm)) expect(server, tool).toContain(`'${tool}'`);
  });
  it('lists every token', () => {
    const missing = [...allTokens].filter((t) => { const [group, name] = t.split('.'); return !text['design-system']!.includes(`| \`${name}\` | \`--${group}-${name!.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()}\``); });
    expect(missing).toEqual([]);
  });
  it('gives agents the same guides', () => {
    for (const n of [...docNames, 'changelog', 'design-system']) expect(existsSync(`dist/public/guides/${n}.md`), n).toBe(true);
    const list = readFileSync('dist/public/llms.txt', 'utf8');
    for (const n of [...names(blocks), ...names(charts)].filter((x) => specs.some((s) => s.name === x))) expect(list).toContain(`](docs/${kebab(n)}.md)`);
  });
});

describe('the name and the logo', () => {
  it('are the same in the header, in what agents read, and in the icon', () => {
    const icon = readFileSync('site/icons/icon.svg', 'utf8');
    expect(icon).toContain(mark);
    expect(mark.match(/M/g)).toHaveLength(readFileSync('site/icons/fraction-original.svg', 'utf8').match(/<rect/g)!.length);
    expect(readFileSync('dist/public/llms.txt', 'utf8').startsWith(`# ${project}\n`)).toBe(true);
  });
  it('gives the skill its folder in one place, so that a copied command points at files that are there', () => {
    expect(existsSync(`${skillDir}/scripts/add.mjs`)).toBe(true);
    for (const f of ['scripts/site.ts', 'scripts/delivery.ts', 'site/delivery.tsx'].filter(here)) for (const [, name] of readFileSync(f, 'utf8').matchAll(/dist\/skill\/([^/`']+)/g)) expect(`dist/skill/${name}`, f).toBe(skillDir);
  });
});
