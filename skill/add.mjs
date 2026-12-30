#!/usr/bin/env node
// Copies Fraction components into a project. Never overwrites a file that differs unless --update is given.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { keyNow, NoPro, pull } from './key.mjs';

const assets = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const manifest = JSON.parse(readFileSync(join(assets, 'files.json'), 'utf8'));
const usage = `Usage: node add.mjs <project folder> <Component...|all> [--platform web|native] [--to folder] [--update] [--dry-run]
Components: ${Object.keys(manifest.web).join(', ')}`;
const stop = (m) => { console.error(m); process.exit(1); };

const names = [];
const opt = {};
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--platform' || a === '--to') opt[a.slice(2)] = argv[++i] ?? stop(usage);
  else if (a === '--update' || a === '--dry-run') opt[a.slice(2)] = true;
  else if (a.startsWith('--')) stop(`Unknown option ${a}\n${usage}`);
  else names.push(a);
}
const project = resolve(names.shift() ?? stop(usage));
if (!names.length) stop(usage);
if (!existsSync(join(project, 'package.json'))) stop(`No package.json in ${project}. Give the project's own folder.`);

const pkg = JSON.parse(readFileSync(join(project, 'package.json'), 'utf8'));
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
const platform = opt.platform ?? (deps['react-native'] ? 'native' : 'web');
if (!manifest[platform]) stop(`--platform is web or native, not ${platform}`);

const known = manifest[platform];
// Without a key, all is everything that is free.
const wanted = names.includes('all') ? Object.keys(known).filter((k) => !known[k].pro || keyNow()) : names.map((n) => {
  const owner = Object.keys(known).find((k) => [k, ...known[k].exports].some((e) => e.toLowerCase() === n.toLowerCase()));
  if (owner) return owner;
  if (platform === 'native' && Object.keys(manifest.web).some((k) => k.toLowerCase() === n.toLowerCase())) return stop(`${n} is for web only. Its page in references/components says what an app uses instead. Nothing copied.`);
  return stop(`There is no ${n}. See "When nothing in the catalogue fits" in SKILL.md. Nothing copied.\n${usage}`);
});

// What comes with Pro is not in this folder. It is fetched whole before anything is written.
const fetched = new Map();
try {
  for (const n of [...new Set(wanted)].filter((x) => known[x].pro)) {
    const { source, ...rest } = await (await pull(`source/${platform}/${n}.json`, n)).json();
    known[n] = rest;
    for (const [f, code] of Object.entries(source)) fetched.set(`components/${f}`, Buffer.from(code));
  }
} catch (e) { if (e instanceof NoPro) stop(`${e.message}\nNothing copied.`); throw e; }

const root = resolve(project, opt.to ?? (existsSync(join(project, 'src')) ? 'src/components/ds' : 'components/ds'));
if (!(root + sep).startsWith(project + sep)) stop('--to must be inside the project');

// ---- Work out every file first, so nothing is half copied ----
// With a brand on, the theme and its fonts are the brand's, and brand.mjs writes them.
const brand = join(root, 'theme', 'brand.json');
const branded = existsSync(brand);
const plan = new Map(manifest.base[platform].filter((f) => !branded || !/^(theme|fonts)\//.test(f.to)).map((f) => [f.to, f.from]));
for (const n of wanted) for (const f of known[n].files) plan.set(f, `components/${f}`);

/** The theme from the registry has its fonts inside it. Apart from that it is the same file. */
const fontless = (b) => b.toString('utf8').replace(/url\("(?:data:font|\.\.\/fonts\/)[^"]*"\)/g, 'font');
const alike = (a, b, name) => a.equals(b) || (name === 'theme/vellum.css' && fontless(a) === fontless(b));

const added = [], updated = [], same = [], kept = [];
const write = (to, data) => { if (opt['dry-run']) return; mkdirSync(dirname(join(root, to)), { recursive: true }); writeFileSync(join(root, to), data); };
for (const [to, from] of [...plan].sort()) {
  const data = fetched.get(from) ?? readFileSync(join(assets, from));
  const at = join(root, to);
  if (!existsSync(at)) { write(to, data); added.push(to); }
  else if (alike(readFileSync(at), data, to)) same.push(to);
  else if (opt.update) { write(to, data); updated.push(to); }
  else kept.push(to);
}

// The index keeps whatever the project already has and gains the missing lines.
const lines = [...manifest.index[platform], ...wanted.flatMap((n) => known[n].index)];
const indexAt = join(root, 'index.ts');
const before = existsSync(indexAt) ? readFileSync(indexAt, 'utf8') : '';
const missing = [...new Set(lines)].filter((l) => !before.includes(l));
if (missing.length) {
  write('index.ts', before + (before && !before.endsWith('\n') ? '\n' : '') + missing.join('\n') + '\n');
  (before ? updated : added).push('index.ts');
}

const where = relative(process.cwd(), root) || '.';
console.log(`${opt['dry-run'] ? 'Dry run, nothing written. ' : ''}${[...new Set(wanted)].join(', ')} for ${platform}, in ${where}`);
console.log(`${added.length} added, ${updated.length} updated, ${same.length} already there`);
if (kept.length) console.log(`\nLeft alone because they differ from this version:\n${kept.map((k) => `  ${k}`).join('\n')}\nSomeone edited them, or they are from another version. Look at the differences, then run again with --update to replace them.`);
const packages = [...new Set([...manifest.packages[platform], ...wanted.flatMap((n) => known[n].packages)])].filter((p) => !deps[p]);
if (packages.length) console.log(`\nInstall, using the project's own package manager: ${packages.join(' ')}`);
if (branded && opt.update && !opt['dry-run']) console.log(`\n${execFileSync(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), 'brand.mjs'), project, brand], { encoding: 'utf8' }).trim()}`);
if (!before) console.log(`\nFirst time in this project: do the one-off steps in references/setup.md.`);
process.exit(kept.length ? 2 : 0);
