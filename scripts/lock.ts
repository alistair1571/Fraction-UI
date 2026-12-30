// Adds new token names to tokens/lock.json. It never takes one out: a name that is gone has to be put back, or removed there by hand once nothing uses it.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { tokenNames } from '../tokens/contract.ts';

const at = 'tokens/lock.json';
const was: Record<string, string[]> = existsSync(at) ? JSON.parse(readFileSync(at, 'utf8')) : {};
const next = Object.fromEntries(Object.entries(tokenNames()).map(([group, names]) => [group, [...new Set([...(was[group] ?? []), ...names])]]));
const added = Object.entries(next).flatMap(([group, names]) => names.filter((n) => !was[group]?.includes(n)).map((n) => `${group} ${n}`));
writeFileSync(at, `${JSON.stringify(next, null, 2)}\n`);
console.log(added.length ? `Locked ${added.length}: ${added.join(', ')}` : 'Nothing new to lock');
