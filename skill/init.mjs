#!/usr/bin/env node
// Sets a project up for Fraction in one go: the first components, the rules agents read, and the MCP server for Claude Code, Cursor and Codex.
// Only adds. What a project already has in these files stays, and running it again changes nothing.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const usage = 'Usage: node init.mjs <project folder> [Component...] [--platform web|native] [--dry-run]\nWithout components it starts with Text, Stack and Button.';
const stop = (m) => { console.error(m); process.exit(1); };
const argv = process.argv.slice(2);
const dry = argv.includes('--dry-run');
const at = argv.indexOf('--platform');
const platform = at < 0 ? [] : argv.splice(at, 2);
const unknown = argv.find((a) => a.startsWith('--') && a !== '--dry-run');
if (unknown) stop(`Unknown option ${unknown}\n${usage}`);
const [first, ...names] = argv.filter((a) => a !== '--dry-run');
if (!first) stop(usage);
const project = resolve(first);
if (!existsSync(join(project, 'package.json'))) stop(`No package.json in ${project}. Give the project's own folder.`);
const file = (f) => join(project, f);
const now = (f) => (existsSync(file(f)) ? readFileSync(file(f), 'utf8') : '');

// ---- Work everything out first, so a file that cannot be read stops it before anything is written ----
const plan = [];
const change = (f, next, what) => { if (next !== now(f)) plan.push([f, next, what]); };

const [open, close] = ['<!-- fraction:start -->', '<!-- fraction:end -->'];
const { site, server, tool } = JSON.parse(readFileSync(join(here, '..', 'assets', 'online.json'), 'utf8'));
const pages = join(here, '..', 'references');
// Online, everything it names works on any computer, so the project can keep these files in git. Offline it names this folder.
const run = (name) => (site ? tool.replace('{{name}}', name) : `node ${join(here, `${name}.mjs`)}`);
const fill = { '{{docs}}/catalogue.md': site ? `${site}/catalogue.md` : join(pages, 'catalogue.md'), '{{docs}}/docs': site ? `${site}/docs` : join(pages, 'components'), ...Object.fromEntries(['add', 'check', 'measure'].map((n) => [`{{${n}}}`, run(n)])) };
const rules = `${open}\n${Object.entries(fill).reduce((t, [from, to]) => t.replaceAll(from, to), readFileSync(join(here, '..', 'assets', 'AGENTS.md'), 'utf8')).trim()}\n${close}`;
const agents = now('AGENTS.md');
const [from, to] = [agents.indexOf(open), agents.indexOf(close)];
if ((from < 0) !== (to < 0)) stop(`AGENTS.md has only one of ${open} and ${close}. Put the other back, or take both out, and run this again. Nothing changed.`);
change('AGENTS.md', from < 0 ? `${agents.trimEnd()}${agents.trim() ? '\n\n' : ''}${rules}\n` : agents.slice(0, from) + rules + agents.slice(to + close.length), 'the rules every agent reads');
// Claude Code reads CLAUDE.md, which points at the same rules.
const claude = now('CLAUDE.md');
if (!/@(?:\.\/)?AGENTS\.md/.test(claude)) change('CLAUDE.md', `${claude.trimEnd()}${claude.trim() ? '\n\n' : ''}@AGENTS.md\n`, 'points Claude Code at AGENTS.md');

for (const [f, who] of [['.mcp.json', 'Claude Code'], ['.cursor/mcp.json', 'Cursor']]) {
  let settings = {};
  if (now(f).trim()) try { settings = JSON.parse(now(f)); } catch { stop(`${f} is not valid JSON. Mend it and run this again. Nothing changed.`); }
  const ours = site ? server : { command: 'node', args: [join(here, 'mcp.mjs')] };
  if (JSON.stringify(settings.mcpServers?.fraction) !== JSON.stringify(ours)) change(f, `${JSON.stringify({ ...settings, mcpServers: { ...settings.mcpServers, fraction: ours } }, null, 2)}\n`, `the MCP server, for ${who}`);
}

// Codex keeps its settings in TOML. Ours is one table, so it can be added at the end, or replaced, without reading the rest.
const toml = now('.codex/config.toml');
const ours = site ? server : { command: 'node', args: [join(here, 'mcp.mjs')] };
const table = `[mcp_servers.fraction]\ncommand = ${JSON.stringify(ours.command)}\nargs = ${JSON.stringify(ours.args)}\nstartup_timeout_sec = 60\n`;
const old = /^\[mcp_servers\.fraction\][^\n]*\n(?:(?!\s*\[)[^\n]*\n?)*/m;
change('.codex/config.toml', old.test(toml) ? toml.replace(old, () => `${table}${/\n\s*\n$/.test(old.exec(toml)[0]) ? '\n' : ''}`) : `${toml.trimEnd()}${toml.trim() ? '\n\n' : ''}${table}`, 'the MCP server, for Codex');

const add = spawnSync(process.execPath, [join(here, 'add.mjs'), project, ...(names.length ? names : ['Text', 'Stack', 'Button']), ...platform, ...(dry ? ['--dry-run'] : [])], { encoding: 'utf8' });
if (add.status !== 0 && add.status !== 2) stop(`${add.stdout}${add.stderr}`.trim());
console.log(add.stdout.replace(/\nFirst time in this project:.*\n?/, '').trim());

if (!dry) for (const [f, next] of plan) { mkdirSync(dirname(file(f)), { recursive: true }); writeFileSync(file(f), next); }
console.log(plan.length ? `\n${dry ? 'Would write' : 'Written'}:\n${plan.map(([f, , what]) => `  ${f}: ${what}`).join('\n')}` : '\nThe rules and the MCP server were already there.');
console.log(`
Next:
  1. Do the steps for this framework in ${site ? `${site}/setup.md` : join(pages, 'setup.md')}
  2. Restart Claude Code, Cursor or Codex in this folder, and allow the fraction server when it asks${site ? '' : '\nThe MCP files hold a path on this computer, so keep them out of git if others work on this project.'}`);
process.exit(add.status);
