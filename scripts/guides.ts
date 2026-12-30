// The guides, for the pages and for agents. Their words are in site/docs. Tables of tokens and the changelog are written from the code.
import { readFileSync } from 'node:fs';
import { changes } from '../site/changelog.ts';
import { borderTokens, colorTokens, motionTokens, radiusTokens, shadowTokens, sizeTokens, spaceTokens, textTokens, tokenNames, type Theme } from '../tokens/contract.ts';
import { specs } from '../specs/index.ts';
import { blocks, charts, type Sorted } from '../specs/sections.ts';
import { isPro, pro } from '../specs/tiers.ts';
import { address, cli, here, published, repository, seller, server, site, tool } from './config.ts';
import { kebab, spaced } from './files.ts';

const css = (s: string) => s.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
const count = Object.values(tokenNames()).flat().length;

const named = (g: Sorted[]) => g.flatMap((x) => x.items);
const freeOf = (names: string[]) => String(names.filter((n) => !isPro(n)).length);
const pages = specs.map((s) => s.name).toSorted((a, b) => spaced(a).localeCompare(spaced(b), 'en'));
/** One line for every component: what it can look like, and who draws the three states every screen has. */
const states = () => `| Component | States | Loading | Empty | Error |\n|---|---|---|---|---|\n${pages.map((n) => {
  const s = specs.find((x) => x.name === n)!;
  const who = (k: 'loading' | 'empty' | 'error') => ('state' in s.required[k] ? 'Built in' : 'page' in s.required[k] ? 'Yours' : '–');
  return `| [${spaced(n)}](${kebab(n)}.html) | ${s.states.map((x) => x.name).join(', ')} | ${who('loading')} | ${who('empty')} | ${who('error')} |`;
}).join('\n')}`;
const spacing = () => `| Name | Between |\n|---|---|\n${Object.entries(spaceTokens).map(([k, v]) => `| \`${k}\` | ${v} |`).join('\n')}`;
const codex = `[mcp_servers.fraction]\ncommand = ${JSON.stringify(server.command)}\nargs = ${JSON.stringify(server.args)}\nstartup_timeout_sec = 60`;
const blanks: Record<string, () => string> = {
  states, spacing, codex: () => codex, cli: () => (published ? cli : 'node skill/cli.mjs'), issues: () => `${repository}/issues`, repository: () => repository, site: () => site,
  free: () => freeOf(pages), pro: () => String(pro.length), all: () => String(Number(freeOf(pages)) + pro.length), blocks: () => String(named(blocks).length), freeblocks: () => freeOf(named(blocks)), charts: () => String(named(charts).length), freecharts: () => freeOf(named(charts)),
  seller: () => (seller.name ? `\n## Who we are\n\n${seller.name}, ${seller.address}. Write to ${seller.email}.\n` : ''),
};

/** folder is how the design system's own folder is written: as it is on this computer for the pages, and as a stand-in for files that travel. */
function guide(name: string, folder: string, full: string): string {
  return readFileSync(`site/docs/${name}.md`, 'utf8').replaceAll('{{count}}', String(count))
    .replaceAll('{{init}}', `${tool('init', folder)} .`).replaceAll('{{mcp}}', published ? `${cli} mcp` : `node ${full}/dist/skill/fraction/scripts/mcp.mjs`).replaceAll('{{server}}', JSON.stringify({ mcpServers: { fraction: server } }, null, 2))
    .replaceAll('{{skills}}', published ? `${cli} skills` : `mkdir -p ~/.claude/skills && cp -R ${folder}/dist/skill/fraction* ~/.claude/skills/`).replace(/\{\{(add|brand|key)\}\}/g, (_, n: string) => tool(n, folder)).replace(/\{\{(\w+)\}\}/g, (all, n: string) => blanks[n]?.() ?? all)
    .replace(/```add (\S+)\n```/g, (_, id: string) => `\`\`\`bash\nnpx shadcn@latest add ${address(id, folder)}\n\`\`\``);
}
export const docNames = ['quickstart', 'installation', 'theming', 'tokens', 'api', 'accessibility', 'ai', 'agent-skills', 'troubleshooting', 'pro', 'licence', 'privacy'];

export const changelog = () => `# Changelog\n\nWhat is new, newest first.\n\n${changes.map((c) => `## ${c.date}: ${c.title}\n\n${c.text}${c.items ? `\n\n${c.items.map((n) => `- ${spaced(n)}`).join('\n')}` : ''}`).join('\n\n')}\n`;

/** Every token with its job and value. */
export function tokens(theme: Theme): string {
  const table = (head: string[], rows: string[][]) => `| ${head.join(' | ')} |\n|${head.map(() => '---').join('|')}|\n${rows.map((r) => `| ${r.join(' | ')} |`).join('\n')}`;
  const px = (group: Record<string, string>, values: Record<string, number>, name: string) => table(['Name', 'CSS', 'Value', 'For'], Object.entries(group).map(([k, v]) => [`\`${k}\``, `\`--${name}-${css(k)}\``, `${values[k]}px`, v]));
  return `# Design system: the tokens of Fraction

Every token behind the components, with its value in ${theme.name}. A brand changes the values. The names are locked.

## Colours

${table(['Name', 'CSS', 'Light', 'Dark', 'For'], Object.entries(colorTokens).map(([k, v]) => [`\`${k}\``, `\`--color-${css(k)}\``, theme.color.light[k as 'ink'], theme.color.dark[k as 'ink'], v]))}

## Typography

${table(['Name', 'CSS', 'Font', 'Size and line', 'Weight', 'For'], Object.entries(textTokens).map(([k, v]) => { const t = theme.text[k as 'body']; return [`\`${k}\``, `\`--text-${css(k)}\``, theme.font[t.font].family, `${t.size} / ${t.line}${t.touch ? `, ${t.touch.size} / ${t.touch.line} under a finger` : ''}${t.compact ? `, ${t.compact.size} / ${t.compact.line} below 600` : ''}`, String(t.weight), v]; }))}

## Corners

${px(radiusTokens, theme.radius, 'radius')}

## Shadows

${table(['Name', 'CSS', 'Light', 'For'], Object.entries(shadowTokens).map(([k, v]) => [`\`${k}\``, `\`--shadow-${css(k)}\``, theme.shadow.light[k as 'card'], v]))}

## Spacing

${px(spaceTokens, theme.space, 'space')}

## Sizes

${px(sizeTokens, theme.size, 'size')}

## Edges

${px(borderTokens, theme.border, 'border')}

## Motion

${table(['Name', 'CSS', 'Time and curve', 'For'], Object.entries(motionTokens).map(([k, v]) => { const m = theme.motion[k as 'move']; return [`\`${k}\``, `\`--motion-${css(k)}\``, `${m.ms}ms cubic-bezier(${m.curve.join(', ')})`, v]; }))}
`;
}

export const guidesFor = (where: 'here' | 'anywhere', theme: Theme): Record<string, string> => {
  const [folder, full] = where === 'here' ? [here, process.cwd()] : ['<design-system>', '<design-system>'];
  return { ...Object.fromEntries(docNames.map((n) => [n, guide(n, folder!, full!)])), changelog: changelog(), 'design-system': tokens(theme) };
};
