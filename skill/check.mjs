#!/usr/bin/env node
// Finds places where a project steps outside Fraction. Reads only; changes nothing.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const assets = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const manifest = JSON.parse(readFileSync(join(assets, 'files.json'), 'utf8'));
const [first, ...rest] = process.argv.slice(2);
if (!first || first.startsWith('--')) { console.error('Usage: node check.mjs <project folder> [files or folders to check]'); process.exit(1); }
const project = resolve(first);
if (!existsSync(project)) { console.error(`${project} does not exist`); process.exit(1); }

const skip = /^(node_modules|dist|build|out|coverage|ios|android|vendor|public|\..*)$/;
const isDs = (dir) => existsSync(join(dir, 'theme')) && existsSync(join(dir, 'shared', 'types.ts'));
const files = [];
let ds;
const walk = (path) => {
  if (statSync(path).isFile()) { if (/\.(tsx|jsx|css|scss|ts|js|html)$/.test(path) && !/\.(test|spec|stories|config|d)\.\w+$/.test(path)) files.push(path); return; }
  if (isDs(path)) { ds ??= path; return; }
  for (const e of readdirSync(path, { withFileTypes: true })) if (!skip.test(e.name) && (e.isDirectory() || e.isFile())) walk(join(path, e.name));
};
const findDs = (dir, depth = 0) => {
  if (depth > 5) return;
  for (const e of readdirSync(dir, { withFileTypes: true })) if (e.isDirectory() && !skip.test(e.name)) { const d = join(dir, e.name); if (isDs(d)) return d; const f = findDs(d, depth + 1); if (f) return f; }
};
const targets = rest.length ? rest.map((r) => (existsSync(resolve(project, r)) ? resolve(project, r) : resolve(r))) : [project];
for (const t of targets) { if (!existsSync(t)) { console.error(`${t} does not exist`); process.exit(1); } walk(t); }
ds ??= findDs(project);

const palette = 'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black';
const css = /\.s?css$/, jsx = /\.[jt]sx$/, any = /./;
/** where: which files. find: the pattern. fix: what to do instead. */
const rules = [
  { id: 'colour', where: any, find: /(?<![\w&/]|url\(|href="|href='|to=")#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b(?![\w-])|\b(?:rgb|hsl)a?\(\s*[\d.]|\b(?:oklch|oklab|lab|lch)\(\s*[\d.]/i, fix: 'Use a colour token: var(--color-ink) on web, useTokens().color.ink on native.' },
  { id: 'type', where: any, find: /\bfont-(?:size|weight|family)\s*:(?!\s*(?:var\(|inherit))|\bfont(?:Size|Weight|Family)\s*:\s*(?!t\.|tokens\.|undefined)['"\d]/, fix: 'Use Text with a kind. For a chart label, use font: var(--text-micro).', skipFace: true },
  { id: 'spacing', where: any, find: /\b(?:margin|padding|gap|row-gap|column-gap)(?:-[a-z-]+)?\s*:[^;{}]*?(?<![\w-])(?!0(?:px)?\b)-?\d*\.?\d+(?:px|rem|em)\b|\b(?:margin|padding|gap|rowGap|columnGap)(?:[A-Z]\w*)?\s*:\s*['"]?-?[1-9]|\bgap=\{[^}'"]*\b\d/, fix: 'Use Stack with a named gap. In CSS, use var(--space-group) and its siblings.' },
  { id: 'corners', where: any, find: /\bborder(?:-[a-z]+)*-radius\s*:\s*(?!0|var\(|inherit|50%)[\d.]|\bborder(?:[A-Z]\w*)?Radius\s*:\s*['"]?[1-9]/, fix: 'Use Card, or a radius token.' },
  { id: 'depth', where: any, find: /\bbox-shadow\s*:(?!\s*(?:none|var\(|inherit))|\bboxShadow\s*:\s*['"`](?!none|var\()|\btext-shadow\s*:(?!\s*none)|\bshadow(?:Color|Opacity|Radius|Offset)\s*:|\belevation\s*:\s*[1-9]/, fix: 'Components bring their own shadows, and Card already has the one it needs. One floating panel on a marketing page may use var(--shadow-overlay).' },
  { id: 'gradient', where: any, find: /\b(?:linear|radial|conic)-gradient\(|\bLinearGradient\b|\bbackdrop-filter\s*:(?!\s*none)|\bbackdropFilter\s*:/, fix: 'No gradients or glass. The one colour wash is var(--backdrop), on marketing pages only.' },
  { id: 'tailwind', where: jsx, find: new RegExp(`(?<=className=[^>]*[\\s"'\`:])(?:(?:bg|text|border|from|via|to|ring|fill|stroke|divide)-(?:${palette})(?:-\\d+)?|text-(?:xs|sm|base|lg|\\d?xl)|font-(?:medium|semibold|bold|extrabold|black)|rounded(?:-\\w+)?|shadow(?:-\\w+)?|-?(?:[mp][trblxy]?|gap|space-[xy])-(?!0\\b|auto\\b)[\\w.[\\]]+)(?=[\\s"'\`])`), fix: 'Utility classes for looks bypass the tokens. Use the components. Classes for grid and width are fine.' },
  { id: 'raw element', where: jsx, find: /<(?:p|span|h[1-6]|b|i|strong|em|small|button|a|input|textarea|label|select|dialog|details|progress|meter|svg)(?=[\s>/])/, fix: 'Use the Fraction component of the same job: Text, Button, Link, Input, Select, Checkbox, Switch, DatePicker, Dialog, Sheet, Accordion, Progress, Icon. If none does it, see "When nothing in the catalogue fits" in SKILL.md.' },
  { id: 'react-native element', where: jsx, find: /import\s*(?:type\s*)?\{[^}]*\b(?:Text|TextInput|Button|Pressable|Touchable\w+|Switch|Modal|Alert)\b[^}]*\}\s*from\s*['"]react-native['"]/, fix: 'Use the Fraction component of the same job.' },
  { id: 'mouse only', where: jsx, find: /<(?:div|span|li|td|tr|section|article)\b[^>]*\bonClick=(?!\{\(\w+\)\s*=>\s*\w+\.stopPropagation)/, fix: 'No key reaches this. Use Button, Link, or ListRow with href or onPress.' },
  { id: 'does nothing', where: jsx, find: /\bon(?:Press|Click|Submit)=\{\(\)\s*=>\s*(?:\{\s*\}|undefined|null)\}/, fix: 'People press this and nothing happens. Make it work, leave it out, or tell the user that it is still to do.' },
  { id: 'movement', where: any, find: /\btransition(?:-property)?\s*:\s*['"]?all\b/, fix: 'Name what changes, with a motion token: transition: opacity var(--motion-effect-fast).' },
  { id: 'other kit', where: any, find: /from\s*['"](?:lucide-react(?:-native)?|react-icons[^'"]*|@heroicons[^'"]*|@phosphor-icons[^'"]*|phosphor-react[^'"]*|@tabler\/icons[^'"]*|@expo\/vector-icons[^'"]*|@fortawesome[^'"]*|@mui[^'"]*|antd[^'"]*|@chakra-ui[^'"]*|@radix-ui\/themes[^'"]*|react-native-paper[^'"]*|(?:@|~)\/components\/ui[^'"]*)['"]/, fix: 'Mixing kits is what makes a product look assembled. Use Icon and the vellum components.' },
  { id: 'serif number', where: jsx, find: /<Text\b[^>]*\bkind="(?:display|title)"[^>]*>[^<]*\d/, fix: 'display and title are serif, for sentences. Move the figure to its own Text kind="figure", or to the line below.' },
  { id: 'emoji', where: jsx, find: /(?<!\b(?:quick|recent)=\{\[[^\]]*|\bemoji:\s*['"])(?![©®™])\p{Extended_Pictographic}/u, fix: 'Use Icon, or words. Emoji are for what people write, and for quick and recent on Reactions and EmojiPicker.' },
];

const lineAt = (text, i) => text.slice(0, i).split('\n').length;
/** Comments become spaces, so positions still match. */
const blank = (text, isCss) => {
  const space = (m) => m.replace(/[^\n]/g, ' ');
  const s = text.replace(/\/\*[\s\S]*?\*\//g, space);
  return isCss ? s : s.replace(/(^|[^:"'`\w])\/\/[^\n]*/g, space);
};
/** ArticleText styles plain writing, so headings and paragraphs inside it are right. Buttons and fields are not. */
const writing = (text) => text.replace(/<ArticleText\b[\s\S]*?<\/ArticleText>/g, (all) => all.replace(/<(?:p|span|h[23]|strong|em|small|a)(?=[\s>/])/g, (m) => ' '.repeat(m.length)));

const found = [], ignored = [];
let theme = false;
for (const file of files) {
  const raw = readFileSync(file, 'utf8');
  const lines = raw.split('\n');
  const text = blank(raw, css.test(file)).replace(/@font-face\s*\{[^}]*\}/g, (m) => m.replace(/[^\n]/g, ' '));
  const outside = writing(text);
  for (const r of rules) {
    if (!r.where.test(file)) continue;
    for (const m of (r.id === 'raw element' ? outside : text).matchAll(new RegExp(r.find.source, [...new Set(`${r.find.flags}g`)].join('')))) {
      const line = lineAt(text, m.index);
      // An exception needs a reason, on the same line or the one above.
      const why = /ds-ignore:\s*(\S.*?)\s*(?:\*\/\}?|-->|$)/.exec(`${lines[line - 2]?.includes('ds-ignore') ? lines[line - 2] : lines[line - 1]}`)?.[1];
      (why ? ignored : found).push({ rule: r, why, at: `${relative(project, file)}:${line}`, code: (m[0] + (/^(type|spacing|corners)$/.test(r.id) ? /^[^;,}\n>)]*/.exec(text.slice(m.index + m[0].length))[0] : '')).trim().replace(/\s+/g, ' ').slice(0, 80) });
    }
  }
}

// ---- Set-up, on the whole project ----
const setup = [];
if (!ds) setup.push('Fraction is not in this project yet. Run add.mjs first.');
else {
  const native = existsSync(join(ds, 'theme', 'vellum.native.ts'));
  const all = [];
  const collect = (dir) => { for (const e of readdirSync(dir, { withFileTypes: true })) { const p = join(dir, e.name); if (e.isDirectory()) { if (!skip.test(e.name) && p !== ds) collect(p); } else if (/\.(tsx|jsx|ts|js|html|astro)$/.test(e.name)) all.push(p); } };
  collect(project);
  const has = (re) => all.some((f) => re.test(readFileSync(f, 'utf8')));
  if (native) { if (!has(/<DesignSystem\b[^>]*\btheme=/)) setup.push('DesignSystem is not around the app. See references/setup.md.'); }
  else if (!has(/data-theme=\{?["']vellum["']|dataset\.theme\s*=\s*["']vellum["']/)) setup.push('data-theme="vellum" is not on the html element, so nothing is styled. See references/setup.md.');
  // A theme made before a token was added leaves the new parts without a value.
  const file = native ? 'vellum.native.ts' : 'vellum.css';
  const names = (path) => new Set(readFileSync(path, 'utf8').match(native ? /^ +"?\w+"?(?=:)/gm : /--[\w-]+(?=:)/g)?.map((n) => n.replace(/[\s"]/g, '')));
  const mine = existsSync(join(ds, 'theme', file)) ? names(join(ds, 'theme', file)) : new Set();
  const missing = [...names(join(assets, 'theme', file))].filter((n) => !/^\d+$/.test(n) && !mine.has(n));
  if (missing.length && existsSync(join(ds, 'theme', 'brand.json'))) setup.push(`The theme has no value for ${missing.slice(0, 4).join(', ')}. Run brand.mjs again with theme/brand.json.`);
  theme = true;
}
/** The theme from the registry has its fonts inside it. Apart from that it is the same file. */
const fontless = (b) => b.toString('utf8').replace(/url\("(?:data:font|\.\.\/fonts\/)[^"]*"\)/g, 'font');
const alike = (a, b, name) => a.equals(b) || (name === 'theme/vellum.css' && fontless(a) === fontless(b));
const changed = !theme ? [] : (() => {
  const out = [];
  const platform = existsSync(join(ds, 'theme', 'vellum.native.ts')) ? 'native' : 'web';
  const branded = existsSync(join(ds, 'theme', 'brand.json'));
  const from = new Map(manifest.base[platform].filter((f) => !branded || !/^(theme|fonts)\//.test(f.to)).map((f) => [f.to, f.from]));
  for (const c of Object.values(manifest[platform])) for (const f of c.files) from.set(f, `components/${f}`);
  for (const [to, src] of from) if (existsSync(join(ds, to)) && !alike(readFileSync(join(ds, to)), readFileSync(join(assets, src)), to)) out.push(to);
  return out;
})();

// ---- A token that nobody gives a value draws nothing, and says nothing ----
if (ds && existsSync(join(ds, 'theme', 'vellum.css'))) {
  const known = new Set(), names = (text) => { for (const [, n] of text.matchAll(/(--[\w-]+)['"]?\]?\s*:/g)) known.add(n); };
  const inDs = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) inDs(join(d, e.name)); else if (/\.(css|tsx?)$/.test(e.name)) names(readFileSync(join(d, e.name), 'utf8')); };
  inDs(ds);
  for (const file of files) names(readFileSync(file, 'utf8'));
  const rule = { id: 'no such token', fix: 'Nothing has this name, so the style is ignored. The names are in references/names.md. A figure takes no hyphen: --color-data4.' };
  for (const file of files) { const text = blank(readFileSync(file, 'utf8'), css.test(file)); for (const m of text.matchAll(/var\(\s*(--(?:color|space|text|radius|size|shadow|motion|border|layer)-[\w-]+)/g)) if (!known.has(m[1])) found.push({ rule, at: `${relative(project, file)}:${lineAt(text, m.index)}`, code: m[1] }); }
  if (found.some((f) => f.rule === rule)) rules.push(rule);
}

for (const s of setup) console.log(`set-up: ${s}`);
for (const r of rules) {
  const mine = found.filter((f) => f.rule === r);
  if (!mine.length) continue;
  console.log(`\n${r.id} (${mine.length}): ${r.fix}`);
  const places = new Map();
  for (const f of mine) places.set(f.at, [...(places.get(f.at) ?? []), f.code]);
  for (const [at, code] of [...places].slice(0, 12)) console.log(`  ${at}  ${code.join('  ')}`);
  if (places.size > 12) console.log(`  and ${places.size - 12} more lines`);
}
if (ignored.length) console.log(`\nAllowed exceptions (${ignored.length}). Mention these to the user:\n${ignored.map((f) => `  ${f.at}  ${f.rule.id}: ${f.why}`).join('\n')}`);
if (changed.length) console.log(`\nNote: ${changed.length} copied file${changed.length === 1 ? ' differs' : 's differ'} from this version of Fraction, by an edit or by age. Every screen that uses one shows it: ${changed.slice(0, 6).join(', ')}${changed.length > 6 ? '…' : ''}\nCompare with ${join(assets, 'components')}`);
const faulty = new Set(found.map((f) => f.at.replace(/:\d+$/, ''))).size;
const total = found.length + setup.length;
console.log(total ? `\n${total} to fix${faulty ? ` in ${faulty} of ${files.length} file${files.length === 1 ? '' : 's'}` : ''}` : `OK: ${files.length} files keep to Fraction`);
process.exit(total ? 1 : 0);
