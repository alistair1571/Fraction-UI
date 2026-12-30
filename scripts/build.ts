// Turns the theme and specs into web CSS, native values, docs and a preview. Run: npm run build
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { colorTokens, spaceTokens } from '../tokens/contract.ts';
import { vellum } from '../themes/vellum.ts';
import { drafts, specs } from '../specs/index.ts';
import type { Prop, Spec } from '../specs/types.ts';
import { checkAll, tagsIn } from './check.ts';
import { address, importPath, published, site, tool } from './config.ts';
import { buildDelivery } from './delivery.ts';
import { exportsOf, filesFor, indexFor, kebab, spaced } from './files.ts';
import { css, native, note } from './output.ts';
import { preview } from './preview.ts';
import { writeReadme, counts } from './readme.ts';
import { buildSkill, skillDir } from './skill.ts';
import { splitSkill } from './split.ts';
import { isPro } from '../specs/tiers.ts';

const problems = checkAll();
if (problems.length) { console.error(problems.join('\n')); console.error('\nNothing built. Fix these first.'); process.exit(1); }

// ---- Docs ----
const cell = (s: string) => s.replace(/\|/g, '\\|');
const list = (a: string[]) => a.map((x) => `- ${x}`).join('\n');
const code = (c: string, lang = 'tsx') => `\`\`\`${lang}\n${c}\n\`\`\``;
const propTable = (props: Prop[]) => `| Prop | Type | Default | Notes |\n|---|---|---|---|\n${props.map((p) => `| \`${p.name}\` | \`${cell(p.type)}\` | ${p.required ? '**required**' : p.default ? cell(p.default.startsWith("'") && p.default.endsWith("'") || /^\w+$/.test(p.default) ? `\`${p.default}\`` : p.default) : ''} | ${cell(p.note)} |`).join('\n')}`;
const written = new Set(specs.map((s) => s.name));
const ref = (n: string) => (isPro(n) ? `[${n}](${site}/${kebab(n)}) (Pro)` : written.has(n) ? `[${n}](${kebab(n)}.md)` : `${n} (planned)`);
const allExports = new Set(specs.flatMap(exportsOf));
const usedIn = (s: Spec) => [...new Set([...tagsIn(s.usage).map((t) => t.name), ...(s.hook ? [s.hook] : [])])].filter((n) => allExports.has(n)).sort();

function needs(name: string, platform: 'web' | 'native'): string {
  const { files, packages } = filesFor(name, platform);
  const extra = packages.filter((p) => !['react', 'react-native'].includes(p));
  return files.map((f) => `\`${f.replace('components/', '')}\``).join(', ') + (extra.length ? `. Also install \`${extra.join('`, `')}\`` : '');
}

function page(s: Spec): string {
  const id = address(kebab(s.name), '<design-system>');
  const install = [['npm', 'npx shadcn@latest add'], ['pnpm', 'pnpm dlx shadcn@latest add'], ['yarn', 'yarn dlx shadcn@latest add'], ['bun', 'bunx --bun shadcn@latest add']] as const;
  return `<!-- ${note} Source: specs/${kebab(s.name)}.ts -->
# ${spaced(s.name)}${spaced(s.name) === s.name ? '' : `\n\nIn code: \`${s.name}\`.`}

${s.purpose}

Status: **${s.status === 'spec' ? 'written for review, not built' : s.status}**

## When to use
${list(s.useWhen)}

## When not to use
${s.avoidWhen.map((a) => `- ${a.when} Use ${ref(a.use)}.`).join('\n')}

${s.status === 'spec' ? '' : isPro(s.name) ? `## Installation
Part of Fraction Pro, so it needs a licence key. Save the key once on this computer, and then add the component. Never rebuild it from this page.

${code(`${tool('key', '<design-system>')} fr_your_key\n${tool('add', '<design-system>')} . ${s.name}`, 'bash')}

Then: \`import { ${exportsOf(s).join(', ')} } from '${importPath}'\`

` : `## Installation
Adds the source to your project, with the files it needs, the theme and the fonts. Tailwind is not needed.${published ? '' : ' \`<design-system>\` is the folder Fraction is in, after \`npm run build\`.'}${s.webOnly ? ' This one is for web only.' : ` For React Native, use \`${kebab(s.name)}-native\`.`}

${install.map(([n, c]) => `**${n}**\n\n${code(`${c} ${id}`, 'bash')}`).join('\n\n')}

Then: \`import { ${exportsOf(s).join(', ')} } from '${importPath}/${kebab(s.name)}'\`

**Manual**

1. Copy \`dist/vellum.css\` and \`fonts/\`${s.webOnly ? '' : ' for web, or \`dist/vellum.native.ts\` for React Native'}.
2. Copy these files into \`components/ds/\`, keeping their folders.
   - Web: ${needs(s.name, 'web')}
${s.webOnly ? '' : `   - React Native: ${needs(s.name, 'native')}\n`}3. Create \`components/ds/index.ts\`, or add the last line to it if you have one.

${code(indexFor(s.name, exportsOf(s), 'web').trim(), 'ts')}

${s.webOnly ? '' : '   On React Native, change \`.web\` to \`.native\` and leave out the CSS line.\n'}4. On web, put \`data-theme="vellum"\` on the \`html\` element.

`}## Usage
${code(s.status === 'spec' ? s.usage : `import { ${usedIn(s).join(', ')} } from '${importPath}';\n\n${s.usage}`)}

## Examples
${s.examples.map((e) => `### ${e.title}\n${code(e.code)}`).join('\n\n')}

### Common mistake
${code(s.wrong.code)}
${s.wrong.why}

Instead:

${code(s.wrong.instead)}

## Variants
| Variant | Use for |
|---|---|
${s.variants.map((v) => `| ${v.name} | ${cell(v.use)} |`).join('\n')}

## States
| State | Behaviour |
|---|---|
${s.states.map((v) => `| ${v.name} | ${cell(v.behaviour)} |`).join('\n')}

### Required states
Every screen has to answer these three. \`Built in\` means the component draws it. \`You\` means the page has to.

| When | Who | What |
|---|---|---|
${(['loading', 'empty', 'error'] as const).map((k) => { const n = s.required[k]; return 'state' in n ? `| ${k} | Built in | See ${n.state} above |` : 'page' in n ? `| ${k} | You | ${cell(n.page)} |` : `| ${k} | Not needed | ${cell(n.never)} |`; }).join('\n')}

## Keyboard
${typeof s.keyboard === 'string' ? s.keyboard : `| Key | What it does |\n|---|---|\n${s.keyboard.map((k) => `| ${k.keys.join(' or ')} | ${cell(k.does)} |`).join('\n')}`}

## API reference
${propTable(s.props)}
${(s.parts ?? []).map((p) => `\n### ${p.name}\n${p.purpose}\n\n${propTable(p.props)}\n`).join('')}
## Accessibility
${list(s.accessibility)}

## Motion
${list(s.motion)}

## Responsive
${list(s.responsive)}

## Performance
${list(s.performance)}

## Notes for AI
${list(s.notesForAI)}
`;
}

/** The short version agents read first. */
function catalogue(): string {
  const sig = (props: Prop[]) => props.map((p) => `${p.name}${p.required ? '' : '?'}: ${p.type}`).join('; ');
  return `<!-- ${note} -->
# Component catalogue

Read this before building any screen. Open \`docs/<name>.md\` for a component you are about to use.

${specs.map((s) => `## ${s.name}
${s.purpose}${s.webOnly ? ' Web only.' : ''}${isPro(s.name) ? ' Pro.' : ''}
- Not when: ${s.avoidWhen.map((a) => `${a.when.replace(/\.$/, '')} → ${a.use}`).join('; ')}
- Props: \`${sig(s.props)}\`${(s.parts ?? []).map((p) => `\n- ${p.name}: \`${sig(p.props)}\``).join('')}
${s.notesForAI.map((n) => `- ${n}`).join('\n')}

${code(s.usage)}`).join('\n\n')}

## Not in this list
If you need something else, say so, and do not build a substitute inside a screen.

## Spacing names
In CSS, \`var(--space-<name>)\`. On native, \`useTokens().space\`.

${Object.entries(spaceTokens).map(([k, v]) => `- \`${k}\`: ${v}`).join('\n')}

## Colour names
In CSS, \`var(--color-<name>)\` with hyphens, so \`inkMuted\` is \`--color-ink-muted\`. A figure takes no hyphen: \`data4\` is \`--color-data4\`. On native, \`useTokens().color\`.

${Object.entries(colorTokens).map(([k, v]) => `- \`${k}\`: ${v}`).join('\n')}

## The style: vellum
${vellum.character.summary}
- Signature: ${vellum.character.signature}
${vellum.character.layout.map((l) => `- ${l}`).join('\n')}
${vellum.character.motion.map((l) => `- Motion: ${l}`).join('\n')}
${vellum.character.never.map((l) => `- Never: ${l}`).join('\n')}
`;
}

for (const d of ['dist', 'docs']) mkdirSync(d, { recursive: true });
writeFileSync('dist/vellum.css', css(vellum));
writeFileSync('dist/vellum.native.ts', native(vellum));
const docs = Object.fromEntries(specs.map((s) => [kebab(s.name), page(s)]));
for (const [name, doc] of Object.entries(docs)) writeFileSync(`docs/${name}.md`, doc);
for (const s of drafts) writeFileSync(`docs/${kebab(s.name)}.md`, page(s));
writeFileSync('catalogue.md', catalogue());
if (!existsSync('dist/pro-folder.json')) writeFileSync('dist/pro-folder.json', JSON.stringify({ folder: 'not-built' }));
buildSkill(docs, catalogue());
splitSkill('dist/open');
buildDelivery(docs, catalogue(), vellum);
writeFileSync('dist/public/counts.json', JSON.stringify(counts));
writeReadme();
writeFileSync('preview.html', preview(vellum, css(vellum, (f) => `data:font/woff2;base64,${readFileSync(`fonts/${f}`, 'base64')}`)));
console.log(`Built vellum, ${specs.length + drafts.length} docs, catalogue.md, preview.html, the skill in ${skillDir}, and the registry in dist/public`);
