// Fills in the parts of README.md that come from the specs, between their markers.
import { readFileSync, writeFileSync } from 'node:fs';
import { specs } from '../specs/index.ts';
import { blocks, charts } from '../specs/sections.ts';
import { isPro, pro } from '../specs/tiers.ts';
import { site } from './config.ts';
import { kebab, spaced } from './files.ts';

const free = specs.filter((s) => !isPro(s.name)), names = (g: typeof blocks) => g.flatMap((x) => x.items), open = (g: typeof blocks) => names(g).filter((n) => !isPro(n)).length;
export const counts = { components: free.length + pro.length, free: free.length, pro: pro.length, native: free.filter((s) => !s.webOnly).length, blocks: names(blocks).length, charts: names(charts).length };
export function readme(text = readFileSync('README.md', 'utf8')): string {
  const fill = (name: string, value: string) => { text = text.replace(new RegExp(`(<!-- ${name}:start -->\n)[\\s\\S]*?(<!-- ${name}:end -->)`), (_, a: string, b: string) => `${a}${value}\n${b}`); };
  fill('counts', `**${counts.free} free components for React**, ${counts.native} of them for React Native too, with ${open(blocks)} whole parts of a page and ${open(charts)} charts among them. [Fraction Pro](${site}/pricing) adds ${counts.pro} more.`);
  const links = (list: string[]) => list.map((n) => ({ n, name: spaced(n) })).toSorted((a, b) => a.name.localeCompare(b.name)).map(({ n, name }) => `[${name}](${site}/${kebab(n)})`).join(' · ');
  fill('components', links(free.map((s) => s.name)));
  fill('pro', links(pro));
  return text;
}
export const writeReadme = () => writeFileSync('README.md', readme());
