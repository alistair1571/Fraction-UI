// Writes components/emoji-picker/emoji-data.ts from a local copy of emojibase-data. Run: node scripts/emoji.mjs <path to emojibase-data>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const from = process.argv[2];
const all = JSON.parse(readFileSync(`${from}/en/data.json`, 'utf8'));
const groups = [['Faces', [0]], ['People', [1]], ['Animals and nature', [3]], ['Food', [4]], ['Places', [5]], ['Activities', [6]], ['Things', [7]], ['Signs', [8]], ['Flags', [9]]];
/** Everyday words that the list leaves out. */
const more = { '1F44D': 'ok yes good agree', '2705': 'done yes finished', '274C': 'no wrong', '1F64F': 'thanks please', '1F44C': 'ok', '1F622': 'sad', '1F62D': 'sad', '1F61E': 'sad', '1F641': 'sad', '2639': 'sad', '1F440': 'look seen', '1F389': 'congratulations well done' };
const seen = new Set(['the', 'of', 'with', 'and', 'a', 'in', 'on']);
// Newer ones are missing from devices that are a few years old, and would show as an empty box.
const line = (e) => {
  const name = e.label.toLowerCase().replace(/^flag: /, '');
  const words = new Set(name.split(/[^\p{L}\p{N}]+/u));
  const tags = [...new Set([...(e.tags ?? []), ...(more[e.hexcode.replace(/-FE0F$/, '')] ?? '').split(' ')].flatMap((t) => t.toLowerCase().split(/[^\p{L}\p{N}]+/u)))].filter((t) => t && !words.has(t) && !seen.has(t));
  return [e.emoji, name, tags.join(' '), e.skins?.some((s) => s.tone === 1) ? '1' : ''].join('|');
};
const out = groups.map(([name, ids]) => [name, all.filter((e) => ids.includes(e.group) && e.version <= 15).sort((a, b) => a.order - b.order).map(line).join('\n')]);
mkdirSync('components/emoji-picker', { recursive: true });
writeFileSync('components/emoji-picker/emoji-data.ts', `// emojibase-data ${JSON.parse(readFileSync(`${from}/package.json`)).version} (MIT, see LICENSE-emojibase.txt). Written by scripts/emoji.mjs: emoji, name, other words, and 1 if it has skin tones.\nexport const data: readonly (readonly [group: string, lines: string])[] = ${JSON.stringify(out, null, 1)};\n`);
writeFileSync('components/emoji-picker/LICENSE-emojibase.txt', readFileSync(`${from}/LICENSE`));
