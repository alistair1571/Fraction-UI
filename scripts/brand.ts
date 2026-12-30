// Puts a brand on vellum. Reads one JSON file, works out every token from it, and writes the theme files.
// In a project that uses vellum, from the skill: node <skill>/scripts/brand.mjs <project folder> <brand.json>
// In this repository: npm run brand -- <brand.json>, which writes to dist/brands/<name>.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brandProblems, changedColours, plain, themeFrom, type Brand } from '../tokens/brand.ts';
import { checkTheme } from '../tokens/check.ts';
import { colorTokens } from '../tokens/contract.ts';
import { foundation } from '../themes/vellum.ts';
import { css, native } from './output.ts';

const here = dirname(fileURLToPath(import.meta.url));
const ours = [join(here, '..', 'fonts'), join(here, '..', 'assets', 'fonts')].find(existsSync)!;
const stop = (m: string): never => { console.error(m); process.exit(1); };
const args = process.argv.slice(2).filter((a) => a !== '--check');
const only = process.argv.includes('--check');
const file = args.pop() ?? stop('Usage: brand <project folder> <brand.json> [--check]');
const project = args.pop();
if (!existsSync(file) || !statSync(file).isFile()) stop(`${file} is not a file`);

const read = (): Brand => { try { return plain(JSON.parse(readFileSync(file, 'utf8'))) as Brand; } catch (e) { return stop(`${file} cannot be read as JSON: ${(e as Error).message}`); } };
const brand = read();
const wrong = brandProblems(brand, Object.keys(colorTokens));
if (wrong.length) stop(`${wrong.join('\n')}\n\nNothing written. Fix these in ${file} first.`);
const theme = themeFrom(brand, foundation);
const unread = checkTheme(theme);
if (unread.length) stop(`${unread.join('\n')}\n\nNothing written. These colours cannot be read together. Change them in ${file}.`);

// ---- Where it goes ----
const isDs = (d: string) => existsSync(join(d, 'theme')) && existsSync(join(d, 'shared', 'types.ts'));
const find = (d: string, depth = 0): string[] => {
  if (isDs(d)) return [d];
  if (depth > 5) return [];
  return readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory() && !/^(node_modules|dist|build|out|ios|android|\..*)$/.test(e.name)).flatMap((e) => find(join(d, e.name), depth + 1));
};
if (project && !existsSync(project)) stop(`${project} does not exist`);
const found = project ? find(resolve(project)) : [];
if (found.length > 1) stop(`Fraction is in this project ${found.length} times. Nothing written. Give the one to put the brand on, and run it again for each of the others:\n${found.map((f) => `  ${f}`).join('\n')}`);
const to = project ? found[0] ?? stop('Fraction is not in this project yet. Run add.mjs first.') : resolve('dist/brands', brand.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
const has = (f: string) => existsSync(join(to, 'theme', f));
const forNative = !project || has('vellum.native.ts'), forWeb = !project || has('vellum.css') || !forNative;

// ---- Fonts, found before anything is written ----
const all = (f?: { file?: string; italic?: string; also?: { file: string }[] }) => [f?.file, f?.italic, ...(f?.also ?? []).map((x) => x.file)].filter((x): x is string => !!x);
const fonts = forWeb ? [...new Map([brand.fonts?.text, brand.fonts?.headline].flatMap(all).map((path) => [basename(path), path]))].map(([name, path]) => ({
  name, from: [resolve(dirname(file), path), join(to, 'fonts', name), join(ours, name)].find(existsSync) ?? stop(`The font file ${path} is not beside ${file}. Nothing written.`),
})) : [];
if (forWeb) for (const name of Object.values(theme.font).flatMap(all)) if (!fonts.some((x) => x.name === name)) fonts.push({ name, from: join(ours, name) });
const licences = readdirSync(ours).filter((f) => f.endsWith('-OFL.txt') && fonts.some((x) => x.from.startsWith(ours) && x.name.startsWith(f.split('-')[0]!)));

const put = (path: string, data: string) => { mkdirSync(dirname(join(to, path)), { recursive: true }); writeFileSync(join(to, path), data); };
if (!only) {
  if (forWeb) put('theme/vellum.css', css(theme));
  if (forNative) put('theme/vellum.native.ts', native(theme));
  put('theme/brand.json', `${JSON.stringify(brand, null, 2)}\n`);
  for (const f of [...fonts, ...licences.map((name) => ({ name, from: join(ours, name) }))]) { const at = join(to, 'fonts', f.name); if (resolve(f.from) !== at) { mkdirSync(dirname(at), { recursive: true }); copyFileSync(f.from, at); } }
}

console.log(only ? `${brand.name} is fine. Nothing written.` : `${brand.name} is on. Written to ${relative(process.cwd(), to) || '.'}`);
const changed = changedColours(brand, theme);
if (changed.length) console.log(`\nTell whoever owns the brand:\n${changed.map((c) => `  ${c}`).join('\n')}`);
const loose = Object.values(theme.font).filter((f) => !f.file).map((f) => f.family);
if (forWeb && loose.length) console.log(`\nLoad these fonts yourself on the web, as no file was given: ${[...new Set(loose)].join(', ')}`);
if (forNative) console.log(`\nIn an app, load the fonts under these names: ${[...new Set(Object.values(theme.font).flatMap((f) => [...Object.values(f.native), ...(f.nativeItalic ? [f.nativeItalic] : [])]))].join(', ')}`);
