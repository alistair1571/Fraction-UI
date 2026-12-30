// Fails when a theme or spec breaks the contract. Run: npm run check
import { readFileSync } from 'node:fs';
import { allTokens, tokenNames } from '../tokens/contract.ts';
import { checkTheme } from '../tokens/check.ts';
import { vellum } from '../themes/vellum.ts';
import { allSpecs, specs } from '../specs/index.ts';
import { changes } from '../specs/changes.ts';
import { coreNames, map } from '../specs/map.ts';
import { isPro } from '../specs/tiers.ts';
import type { Prop, Spec } from '../specs/types.ts';

/** The public repository holds what is free, and nothing that comes with Pro. */
const freeOnly = !specs.some((s) => isPro(s.name));

// ---- Theme ----
/** The names are locked: a brand changes values, and what is built on a name must keep working. New names may be added, with npm run lock. */
export function checkLock(lock: Record<string, string[]> = JSON.parse(readFileSync('tokens/lock.json', 'utf8'))): string[] {
  const now = tokenNames();
  return Object.entries(lock).flatMap(([group, names]) => names.filter((n) => !now[group]?.includes(n)).map((n) => `The ${group} token ${n} is locked and is gone. Projects use that name, so put it back`))
    .concat(Object.entries(now).flatMap(([group, names]) => names.filter((n) => !lock[group]?.includes(n)).map((n) => `The ${group} token ${n} is new. Run npm run lock to lock its name`)));
}

// ---- Specs ----
interface Tag { name: string; attrs: string[]; at: number }
/** Reads the component tags in an example, with the attribute names on each. */
export function tagsIn(code: string): Tag[] {
  const tags: Tag[] = [];
  for (const m of code.matchAll(/<([A-Z]\w*)/g)) {
    let i = m.index + m[0].length;
    const attrs: string[] = [];
    while (i < code.length) {
      while (/\s/.test(code[i] ?? '')) i++;
      if (code[i] === '>' || code[i] === '/') break;
      const name = /^[\w-]+/.exec(code.slice(i))?.[0];
      if (!name) break;
      attrs.push(name);
      i += name.length;
      if (code[i] !== '=') continue;
      i++;
      if (code[i] === '"') i = code.indexOf('"', i + 1) + 1;
      else for (let depth = 0; i < code.length; ) { const ch = code[i++]; if (ch === '{') depth++; if (ch === '}' && --depth === 0) break; }
    }
    tags.push({ name: m[1]!, attrs, at: m.index });
  }
  return tags;
}

export function checkSpec(s: Spec, all: Spec[]): string[] {
  const out: string[] = [];
  const say = (m: string) => out.push(`${s.name}: ${m}`);
  const known = new Map<string, Prop[]>();
  for (const x of all) { known.set(x.name, x.props); for (const p of x.parts ?? []) known.set(p.name, p.props); }

  if (!coreNames.includes(s.name)) say('is not in specs/map.ts');
  for (const k of ['useWhen', 'avoidWhen', 'variants', 'states', 'props', 'tokens', 'examples', 'accessibility', 'motion', 'responsive', 'performance', 'notesForAI'] as const) if (!s[k].length) say(`${k} is empty`);
  for (const k of ['loading', 'empty', 'error'] as const) {
    const need = s.required?.[k];
    if (!need) say(`does not say what happens for ${k}`);
    else if ('state' in need) { if (!s.states.some((x) => x.name === need.state)) say(`points to the state ${need.state} for ${k}, which it does not have`); }
    else if (('page' in need ? need.page : need.never).length < 12) say(`gives no reason for ${k}`);
  }
  if (!s.keyboard?.length) say('does not say what the keyboard does');
  for (const a of s.avoidWhen) if (!coreNames.includes(a.use)) say(`points to ${a.use}, which is not in the map`);
  for (const t of s.tokens) if (!allTokens.has(t)) say(`uses unknown token ${t}`);

  for (const code of [s.usage, ...s.examples.map((e) => e.code), s.wrong.instead]) {
    if (/#[0-9a-f]{3,8}\b/i.test(code) || /style=|className=/.test(code)) say(`example sets its own styling: ${code.split('\n')[0]}`);
    if (/gap=\{/.test(code)) say('example uses a number for gap');
    const tags = tagsIn(code);
    // Toast is called, not drawn: useToast().
    if (code !== s.wrong.instead && !code.includes(`use${s.name}(`) && !tags.some((t) => t.name === s.name || s.parts?.some((p) => p.name === t.name))) say('has an example that does not use it');
    for (const t of tags) {
      const props = known.get(t.name);
      if (!props) continue; // Not written yet, or a stand-in for the reader's own component.
      for (const a of t.attrs) if (!props.some((p) => p.name === a)) say(`example passes ${a} to ${t.name}, which has no such prop`);
      for (const p of props) if (p.required && p.name !== 'children' && !t.attrs.includes(p.name)) say(`example leaves out ${t.name}'s required ${p.name}`);
      if (t.attrs.includes('href') && t.attrs.includes('onPress')) say(`example gives ${t.name} both href and onPress`);
      if (t.name === 'Input' && !t.attrs.includes('label') && code.lastIndexOf('<FormField', t.at) <= code.lastIndexOf('</FormField>', t.at)) say('example has an Input with no label');
      if (['Select', 'DatePicker', 'Combobox', 'TagInput', 'NumberField', 'DateRangePicker', 'TimePicker'].includes(t.name) && !t.attrs.includes('label') && code.lastIndexOf('<FormField', t.at) <= code.lastIndexOf('</FormField>', t.at)) say(`example has a ${t.name} with no label`);
    }
  }
  return out;
}

export function checkAll(): string[] {
  const out = [...checkLock(), ...checkTheme(vellum), ...allSpecs.flatMap((s) => checkSpec(s, allSpecs))];
  for (const n of [...map[1], ...map[2], ...map[3], ...map[4], ...map[5], ...map[6], ...map[7], ...map[8], ...map[9], ...map[10], ...map[11], ...map[12], ...map[13], ...map[14], ...map[15], ...map[16], ...map[17]]) if (!specs.some((s) => s.name === n) && !(isPro(n) && freeOnly)) out.push(`${n} should be built and is not`);
  for (const c of changes) {
    const to = specs.find((s) => s.name === c.to);
    if (to) out.push(...checkSpec({ ...to, props: [...to.props.filter((p) => !c.replaces?.includes(p.name)), ...c.props], usage: c.usage, examples: [{ title: c.name, code: c.usage }] }, [...allSpecs.filter((s) => s !== to), { ...to, props: [...to.props, ...c.props] }]).filter((m) => m.includes('example')).map((m) => `${c.name}, ${m}`));
    if (!to) out.push(`${c.name}: changes ${c.to}, which is not built`);
    for (const p of c.props) if (to?.props.some((x) => x.name === p.name) !== !!c.replaces?.includes(p.name)) out.push(`${c.name}: ${p.name} is ${c.replaces?.includes(p.name) ? 'not yet on' : 'already on'} ${c.to}`);
  }
  return out;
}

if (import.meta.main) {
  const problems = checkAll();
  if (problems.length) { console.error(problems.join('\n')); console.error(`\n${problems.length} problems`); process.exit(1); }
  console.log(`OK: vellum and ${allSpecs.length} specs, ${specs.length} of them built${changes.length ? `, ${changes.length} changes proposed` : ''}`);
}
