#!/usr/bin/env node
// The licence key of Fraction Pro: where it is kept, and how Pro source is asked for with it. Run by itself, it saves or checks the key.
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const online = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'online.json'), 'utf8'));
export const site = process.env.FRACTION_SITE || online.site;
const kept = join(process.env.XDG_CONFIG_HOME || join(homedir(), '.config'), 'fraction', 'key');
export const keyNow = () => (process.env.FRACTION_KEY || (existsSync(kept) ? readFileSync(kept, 'utf8') : '')).trim();
const how = `Get a key at ${site}/pricing, then save it once with: ${online.tool?.replace('{{name}}', 'key') ?? 'node key.mjs'} <your key>`;

/** Says why in words, so an agent can pass it on. */
export class NoPro extends Error {}
/** Asks for something that comes with Pro. what is what the person asked for, in words. */
export async function pull(path, what) {
  const key = keyNow();
  if (!key) throw new NoPro(`${what} is part of Fraction Pro, and there is no licence key on this computer. ${how}. Do not write a copy of it from its page: offer a free component, or ask.`);
  let answer;
  try { answer = await fetch(`${site}/pro/${path}`, { headers: { authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(20000) }); } catch { throw new NoPro(`${what} could not be fetched, because ${site} did not answer. Check the connection and try again.`); }
  if (answer.status === 401) throw new NoPro(`${what} is part of Fraction Pro, and the key on this computer does not work: it was replaced, or the plan has ended. Find the one that does at ${site}/account.`);
  if (!answer.ok) throw new NoPro(`${what} could not be fetched (${answer.status}). Try again, or open an issue.`);
  return answer;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [given] = process.argv.slice(2);
  if (given === '--remove') { rmSync(kept, { force: true }); console.log('The key is gone from this computer. It still works elsewhere.'); process.exit(); }
  if (given?.startsWith('-')) { console.error('Usage: key [<your key> | --remove]'); process.exit(1); }
  const key = given?.trim() || keyNow();
  if (!key) { console.log(`There is no key on this computer. ${how}`); process.exit(1); }
  let answer;
  try { answer = await fetch(`${site}/api/key`, { headers: { authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(20000) }); } catch { console.error(`${site} did not answer. Nothing was saved.`); process.exit(1); }
  if (!answer.ok) { console.error(answer.status === 401 ? `That key does not work. Look for a missing letter, or find it again at ${site}/account. Nothing was saved.` : `${site} answered ${answer.status}. Nothing was saved. Try again in a minute.`); process.exit(1); }
  const { plan, until } = await answer.json();
  if (given) { mkdirSync(dirname(kept), { recursive: true, mode: 0o700 }); writeFileSync(kept, `${key}\n`, { mode: 0o600 }); chmodSync(kept, 0o600); }
  console.log(`${plan}${until ? `, paid until ${until}` : ''}. ${given ? `The key is saved in ${kept}, for every project on this computer.` : 'The key works.'}`);
}
