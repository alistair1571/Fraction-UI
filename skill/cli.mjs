#!/usr/bin/env node
// Fraction on the command line. Each command is one of the scripts of the skill, so they behave the same here and there.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const usage = `Fraction ${version}

  init [folder] [Component...]     set a project up: components, theme, rules for agents, MCP server
  add <folder> <Component...>      copy components in. "all" is every one you may have. --update brings newer versions
  brand <folder> <brand.json>      put a brand on
  check <folder>                   find colours, sizes and other kits from outside the system
  measure <address>                open a running page and measure it. Needs Chrome
  sample <address...>              read the colours, fonts and corners of a site you own. Needs Chrome
  skills [--project]               install the agent skills, for you or for this project
  key [<your key> | --remove]      save the licence key of Fraction Pro, or check the one you have
  mcp                              start the MCP server

The folder is the one with package.json. A dot is this one.`;
const [command, ...rest] = process.argv.slice(2);

if (command === 'skills') {
  const unknown = rest.find((a) => a !== '--project');
  if (unknown) { console.error(`Unknown option ${unknown}\n\n${usage}`); process.exit(1); }
  const to = rest.includes('--project') ? resolve('.claude/skills') : join(homedir(), '.claude/skills');
  const names = readdirSync(join(root, 'skills'));
  const old = names.filter((n) => existsSync(join(to, n)));
  mkdirSync(to, { recursive: true });
  for (const n of names) { rmSync(join(to, n), { recursive: true, force: true }); cpSync(join(root, 'skills', n), join(to, n), { recursive: true }); }
  // The larger jobs come with Pro. A key on this computer brings them along.
  const { keyNow, NoPro, pull } = await import('./skills/fraction/scripts/key.mjs');
  const { proJobs = [] } = JSON.parse(readFileSync(join(root, 'skills/fraction/assets/files.json'), 'utf8'));
  let more = `\n${proJobs.length} more come with Fraction Pro: ${proJobs.join(', ')}.`;
  if (keyNow()) try {
    for (const j of proJobs) {
      const text = await (await pull(`skills/fraction-${j}.md`, `The ${j} skill`)).text();
      mkdirSync(join(to, `fraction-${j}`), { recursive: true }); writeFileSync(join(to, `fraction-${j}`, 'SKILL.md'), text); names.push(`fraction-${j}`);
    }
    more = '';
  } catch (e) { if (!(e instanceof NoPro)) throw e; more = `\n${e.message}`; }
  console.log(`${names.length} skills in ${to}${old.length ? `, ${old.length} of them replaced` : ''}:\n${names.map((n) => `  ${n}`).join('\n')}\n${more}\nStart Claude Code again to use them.`);
} else if (['init', 'add', 'brand', 'check', 'measure', 'sample', 'key', 'mcp'].includes(command)) {
  const args = command === 'init' && !rest.some((a) => !a.startsWith('--')) ? ['.', ...rest] : rest;
  const { status } = spawnSync(process.execPath, [join(root, 'skills/fraction/scripts', `${command}.mjs`), ...args], { stdio: 'inherit' });
  process.exit(status ?? 1);
} else if (command === '--version' || command === '-v') console.log(version);
else { (command && command !== 'help' && command !== '--help' ? console.error : console.log)(command && command !== 'help' && command !== '--help' ? `There is no ${command}.\n\n${usage}` : usage); process.exit(command && command !== 'help' && command !== '--help' ? 1 : 0); }
