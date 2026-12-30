// Writes dist/public: everything an agent or the shadcn command reads, as plain files. Put the folder online as it is.
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { blocks, charts, type Sorted } from '../specs/sections.ts';
import { specs } from '../specs/index.ts';
import { isPro, proJobs } from '../specs/tiers.ts';
import { proDir } from './split.ts';
import type { Theme } from '../tokens/contract.ts';
import { address, importPath, published, registry, site, tool } from './config.ts';
import { guidesFor } from './guides.ts';
import { exportsOf, kebab, spaced } from './files.ts';
import { jobs, jobText, skillDir } from './skill.ts';

export const publicDir = 'dist/public';
type Platform = 'web' | 'native';
interface Known { files: string[]; packages: string[]; index: string[] }
interface Manifest { base: Record<Platform, { to: string; from: string }[]>; index: Record<Platform, string[]>; packages: Record<Platform, string[]>; web: Record<string, Known>; native: Record<string, Known> }

/** docs and catalogue are what npm run build wrote, by file name. Runs after the skill, and gives out the same files. */
export function buildDelivery(docs: Record<string, string>, catalogue: string, theme: Theme): void {
  rmSync(publicDir, { recursive: true, force: true });
  const text = (to: string, value: string, dir = publicDir) => { mkdirSync(dirname(join(dir, to)), { recursive: true }); writeFileSync(join(dir, to), value); };
  const manifest = JSON.parse(readFileSync(`${skillDir}/assets/files.json`, 'utf8')) as Manifest;

  // ---- Registry, in the format of shadcn ----
  // Every file says where it goes, so a project needs neither Tailwind nor a components.json.
  const file = (to: string, content: string) => ({ path: to, type: 'registry:file', target: `components/ds/${to}`, content });
  const items: Record<string, unknown>[] = [];
  // What comes with Pro is written apart, and is not in the open list. Online it is only given out with a key.
  const put = (item: { name: string; files: ReturnType<typeof file>[] } & Record<string, unknown>, pro = false) => {
    text(`r/${item.name}.json`, JSON.stringify({ $schema: 'https://ui.shadcn.com/schema/registry-item.json', type: 'registry:item', ...item }), pro ? proDir : publicDir);
    if (!pro) items.push({ type: 'registry:item', ...item, files: item.files.map(({ content: _, ...f }) => f) });
  };
  const source = (from: string) => readFileSync(from.startsWith('components/') ? from : `${skillDir}/assets/${from}`, 'utf8');
  // A registry only carries text, so the web fonts go inside the CSS.
  const inside = (css: string) => css.replace(/url\("\.\.\/fonts\/([^"]+)"\)/g, (_, f: string) => `url("data:font/woff2;base64,${readFileSync(`fonts/${f}`, 'base64')}")`);
  const up = (lines: string[]) => `${lines.join('\n').replaceAll("'./", "'../")}\n`;

  for (const p of ['web', 'native'] as const) {
    const end = p === 'web' ? '' : '-native';
    put({
      name: `theme${end}`, title: `Theme${p === 'web' ? '' : ' for React Native'}`, description: 'The tokens, the fonts and the DesignSystem that goes round an app. Every component brings it along.',
      dependencies: manifest.packages[p],
      files: [...manifest.base[p].filter((f) => !/\.(woff2|ttf)$/.test(f.to)).map((f) => file(f.to, inside(source(f.from)))), file('design-system/index.ts', up(manifest.index[p]))],
      docs: p === 'web'
        ? `Put data-theme="vellum" on the html element, and <DesignSystem> once round the app: import { DesignSystem } from '${importPath}/design-system'.`
        : `Put <DesignSystem theme={vellum}> once round the app: import { DesignSystem, vellum } from '${importPath}/design-system'. A registry cannot carry the serif font: copy ${published ? `${site}/fonts/` : 'dist/public/fonts/'}GeistSerif-Regular.ttf, and load the fonts as setup.md shows.`,
    });
    for (const s of specs.filter((x) => p === 'web' || !x.webOnly)) {
      const known = manifest[p][s.name]!;
      const id = kebab(s.name);
      put({
        name: `${id}${end}`, title: `${spaced(s.name)}${p === 'web' ? '' : ' for React Native'}`, description: s.purpose,
        dependencies: known.packages, registryDependencies: [published ? `${site}/r/theme${end}.json` : resolve(publicDir, `r/theme${end}.json`)],
        files: [...known.files.map((f) => file(f, readFileSync(`components/${f}`, 'utf8'))), file(`${id}/index.ts`, up(p === 'web' ? ["import './theme/vellum.css';", "import './shared/base.css';", ...known.index] : known.index))],
        docs: `import { ${exportsOf(s).join(', ')} } from '${importPath}/${id}'`,
      }, isPro(s.name));
    }
  }
  text('r/registry.json', JSON.stringify({ $schema: 'https://ui.shadcn.com/schema/registry.json', name: registry.slice(1), homepage: site || 'https://example.com', items }));

  // ---- For agents ----
  const say = (s: string) => s.replaceAll('`', '');
  const line = (name: string, to: string, note: string) => `- [${name}](${to}): ${say(note)}`;
  const install = `npx shadcn@latest add ${address('badge', '<design-system>')}`;
  const guides = `- [catalogue.md](catalogue.md): Every component with its props, and the spacing and colour names. Read this before building a screen
- [setup.md](setup.md): The one-off steps in a project, and how to put a brand on
- [screens.md](screens.md): How to lay out common screens
- [motion.md](motion.md): How things move
- Larger jobs, from start to finish: ${jobs.filter((j) => !proJobs.includes(j)).map((j) => `[${j}](jobs/${j}.md)`).join(', ')}. With Pro also: ${proJobs.join(', ')}
- [AGENTS.md](AGENTS.md): Rules to put in a project's own AGENTS.md
- [design-system.md](guides/design-system.md): Every token, with its job and value
- [quickstart.md](guides/quickstart.md): Two minutes, for Claude Code, Cursor and Codex
- [theming.md](guides/theming.md): How to write a brand file
- [tokens.md](guides/tokens.md): How to map a project's own design tokens
- [api.md](guides/api.md): What all components have in common, and the states of each
- [troubleshooting.md](guides/troubleshooting.md): The MCP server and the command line
- [pro.md](guides/pro.md): What needs a licence key, and how to use one
- [accessibility.md](guides/accessibility.md): What is built in, and what is left to you
- [changelog.md](guides/changelog.md): What is new`;
  const sorted = (groups: Sorted[]) => groups.map((g) => ({ ...g, items: g.items.filter((n) => docs[kebab(n)]) })).filter((g) => g.items.length).map((g) => `- ${g.name}: ${g.items.map((n) => `[${spaced(n)}](docs/${kebab(n)}.md)`).join(', ')}`).join('\n');
  text('llms.txt', `# Fraction

> A design system that AI agents build with: ${specs.length} components for React on the web and React Native, one style called vellum, and one set of tokens that a brand's values drop into.
${published ? `\nBase URL: ${site}/\n` : ''}
Use these components and never write a substitute for one. Props are few and exact, so read a component's page before using it. Colours, type, spacing and corners come from tokens and are never typed into a screen.

Add a component to a project. It brings the files it needs, the theme and the fonts, and does not need Tailwind:

\`\`\`bash
${install}
\`\`\`

For React Native, add \`-native\` to the name. The list of everything free is \`r/registry.json\`.

Those marked Pro need a licence key: see [pro.md](guides/pro.md). Their pages are open, so that you can tell people what they do. Never rebuild one from its page. Without a key, use a free component or ask.

## Guides

${guides}

## Blocks

Components that are a whole part of a page. Look here first.

${sorted(blocks)}

## Charts

By the question they answer.

${sorted(charts)}

## Components

${specs.map((s) => line(spaced(s.name), `docs/${kebab(s.name)}.md`, `${isPro(s.name) ? 'Pro. ' : ''}${s.purpose}${s.webOnly ? ' Web only.' : ''}`)).join('\n')}

## Optional

- [llms-full.txt](llms-full.txt): The catalogue and guides in one file
`);
  const guide = (f: string) => readFileSync(`skill/${f}`, 'utf8');
  const agents = guide('AGENTS.md').replaceAll('{{docs}}', published ? site : '<design-system>/dist/public').replace(/\{\{(add|check|measure)\}\}/g, (_, n: string) => tool(n, '<design-system>'));
  text('AGENTS.md', agents);
  text('catalogue.md', catalogue);
  for (const f of ['setup.md', 'screens.md', 'motion.md']) text(f, guide(f));
  for (const j of jobs.filter((x) => !proJobs.includes(x))) text(`jobs/${j}.md`, jobText(j).replace(/^---[\s\S]*?---\n/, '').replace('{{skill}}', `\`<skill>\` is \`${published ? 'the fraction skill' : '<design-system>/dist/skill/fraction'}\`. Its scripts do the measuring.`));
  text('llms-full.txt', [catalogue, guide('setup.md'), guide('screens.md'), guide('motion.md')].join('\n\n---\n\n'));
  for (const [name, doc] of Object.entries(guidesFor('anywhere', theme))) text(`guides/${name}.md`, doc.replace(/\]\(([\w-]+)\.html\)/g, (_, to: string) => (docs[to] ? `](../docs/${to}.md)` : /^(pricing|account)$/.test(to) ? `](${site}/${to})` : `](${to.replace(/^docs-/, '')}.md)`)));
  for (const [name, doc] of Object.entries(docs)) text(`docs/${name}.md`, doc);
  mkdirSync(`${publicDir}/fonts`, { recursive: true });
  for (const f of readdirSync('fonts')) cpSync(`fonts/${f}`, `${publicDir}/fonts/${f}`);
}
