// Assembles the agent skill: instructions, references, real component source and two scripts, in one folder.
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { buildSync } from 'esbuild';
import { project } from '../site/brand.ts';
import { vellum } from '../themes/vellum.ts';
import { specs } from '../specs/index.ts';
import { published, server, site, tool as named, version } from './config.ts';
import { exportsOf, filesFor, kebab } from './files.ts';

/** The types a project may need from a component, such as BookingValue for its state: the same ones our own index gives. */
const ownIndex = ['components/index.ts', 'components/index.native.ts'].flatMap((f) => readFileSync(f, 'utf8').split('\n'));
const typesOf = (folder: string) => [...new Set(ownIndex.filter((l) => l.startsWith('export type') && l.includes(`'./${folder}/`)))];

export const skillDir = `dist/skill/${project.toLowerCase()}`;

/** The jobs that have a skill of their own beside the main one, by name. Each is also a page of the main one, so it works with only that installed. */
export const jobs = readdirSync('skill/jobs').filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)).toSorted();
export const jobText = (id: string) => readFileSync(`skill/jobs/${id}.md`, 'utf8');

/** docs and catalogue are what npm run build wrote, by file name. */
export function buildSkill(docs: Record<string, string>, catalogue: string): void {
  rmSync(skillDir, { recursive: true, force: true });
  const put = (to: string, from: string) => { mkdirSync(dirname(join(skillDir, to)), { recursive: true }); cpSync(from, join(skillDir, to)); };
  const text = (to: string, value: string) => { mkdirSync(dirname(join(skillDir, to)), { recursive: true }); writeFileSync(join(skillDir, to), value); };

  put('SKILL.md', 'skill/SKILL.md');
  for (const f of ['setup.md', 'screens.md', 'motion.md', 'stand-in.md']) put(`references/${f}`, `skill/${f}`);
  for (const id of jobs) {
    const beside = `${skillDir}-${id}`;
    rmSync(beside, { recursive: true, force: true });
    mkdirSync(beside, { recursive: true });
    writeFileSync(join(beside, 'SKILL.md'), jobText(id).replace('{{skill}}', '`<skill>` is the folder of the main skill, `fraction`, which sits beside this one. Its scripts and pages do the work. If it is not there, say so and stop.'));
    text(`references/jobs/${id}.md`, jobText(id).replace(/^---[\s\S]*?---\n/, '').replace('{{skill}}', '`<skill>` is the folder of the fraction skill, two folders above this page.'));
  }
  for (const f of ['add.mjs', 'check.mjs', 'init.mjs', 'mcp.mjs', 'key.mjs', 'chrome.mjs', 'measure.mjs', 'sample.mjs']) put(`scripts/${f}`, `skill/${f}`);
  text('assets/online.json', JSON.stringify(published ? { version, site, server, tool: named('{{name}}') } : { version, site }));
  // The same code that works out our own theme, so a brand comes out the same here and in a project.
  buildSync({ entryPoints: ['scripts/brand.ts'], outfile: join(skillDir, 'scripts/brand.mjs'), bundle: true, platform: 'node', format: 'esm', banner: { js: '#!/usr/bin/env node' } });
  put('assets/brand.json', 'brands/vellum.json');
  put('assets/AGENTS.md', 'skill/AGENTS.md');
  // The catalogue is too long to read whole. This is what to read first: every name with its job, then the token names and the rules.
  const [first, rest] = [catalogue.slice(catalogue.indexOf('\n## ') + 1, catalogue.indexOf('## Not in this list')), catalogue.slice(catalogue.indexOf('## Not in this list'))];
  text('references/names.md', `# Every component by name\n\nFind the ones that do your job, then print each one's entry, two or three at a time:\n\n\`\`\`bash\nsed -n '/^## ListRow$/,/^## /p' <skill>/references/catalogue.md\n\`\`\`\n\nThose that end in Pro need a licence key. Without one, use a free component or ask. Never rebuild a Pro one from its page.

${first.split(/^## /m).slice(1).map((e) => { const [name, job] = e.split('\n'); return `- \`${name}\`: ${job}`; }).join('\n')}\n\n${rest}`);
  text('references/catalogue.md', catalogue.replace('`docs/<name>.md`', '`references/components/<name>.md`')
    .replace('do not build a substitute inside a screen.', 'do not build a substitute inside a screen. "When nothing in the catalogue fits" in SKILL.md says what to do instead.'));
  // The skill installs with its own script, so the pages leave that section out.
  for (const [name, doc] of Object.entries(docs)) text(`references/components/${name}.md`, doc.replace(/## Installation\n[\s\S]*?(?=## Usage\n)/, ''));

  for (const f of readdirSync('fonts')) put(`assets/fonts/${f}`, `fonts/${f}`);
  for (const f of ['vellum.css', 'vellum.native.ts']) put(`assets/theme/${f}`, `dist/${f}`);

  const platform = (p: 'web' | 'native') => Object.fromEntries(specs.filter((s) => p === 'web' || !s.webOnly).map((s) => {
    const { files, packages } = filesFor(s.name, p);
    const at = kebab(s.name);
    const exports = exportsOf(s);
    const usesIcons = files.some((f) => f.endsWith('/icon/icons.ts'));
    const all = [...files, ...(usesIcons ? ['components/icon/LICENSE-lucide.txt'] : [])].map((f) => f.replace('components/', ''));
    for (const f of all) put(`assets/components/${f}`, `components/${f}`);
    return [s.name, {
      exports, files: all, packages: packages.filter((x) => !['react', 'react-native'].includes(x)),
      index: [`export { ${exports.join(', ')} } from './${at}/${at}.${p}';`, ...typesOf(at), ...(p === 'web' && files.includes('components/shared/picked.ts') ? ["export type { PickedFile } from './shared/picked';"] : [])],
    }];
  }));
  const web = platform('web');
  const native = platform('native');
  const shared = (files: string[]) => files.map((f) => { put(`assets/components/${f}`, `components/${f}`); return { to: f, from: `components/${f}` }; });
  const same = (files: string[]) => files.map((f) => ({ to: f, from: f }));
  text('assets/files.json', JSON.stringify({
    base: {
      web: [...shared(['shared/base.css', 'shared/types.ts', 'shared/provider.web.tsx', 'css.d.ts']), ...same(['theme/vellum.css', 'fonts/Geist-Variable.woff2', 'fonts/Geist-Italic-Variable.woff2', 'fonts/Geist-Ext-Variable.woff2', 'fonts/Geist-ExtItalic-Variable.woff2', 'fonts/GeistSerif-Regular.woff2', 'fonts/Geist-OFL.txt'])],
      native: [...shared(['shared/types.ts', 'shared/picked.ts', 'shared/theme.native.ts', 'shared/provider.native.tsx', 'shared/guard.native.ts']), ...same(['theme/vellum.native.ts', 'fonts/GeistSerif-Regular.ttf', 'fonts/Geist-OFL.txt'])],
    },
    index: {
      web: ["import './theme/vellum.css';", "import './shared/base.css';", "export { DesignSystem } from './shared/provider.web';"],
      native: ["export { DesignSystem, useTokens } from './shared/provider.native';", "export type { NativeTheme } from './shared/theme.native';", "export { vellum } from './theme/vellum.native';", "export type { Pick, PickedFile } from './shared/picked';"],
    },
    packages: { web: [], native: ['@expo-google-fonts/geist', 'expo-font'] },
    web, native,
  }, null, 1));
}
