export type Language = 'tsx' | 'css' | 'html' | 'json' | 'python' | 'swift' | 'shell' | 'text';
/** Comments are quiet and names that matter are strong. Everything else is plain. */
export interface Bit { text: string; kind?: 'quiet' | 'strong' }

const words = (list: string) => `\\b(?:${list.split(' ').join('|')})\\b`;
const quoted = String.raw`"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'`;
/** What is quiet, what is left alone so nothing in it is mistaken for something else, and what is strong. */
const rules: Record<Exclude<Language, 'text'>, [quiet: string, plain: string, strong: string]> = {
  tsx: [String.raw`\/\*[\s\S]*?\*\/|\/\/[^\n]*`, `${quoted}|\`(?:\\\\[\\s\\S]|[^\`\\\\])*\``, `(?<=<\\/?)[A-Za-z][\\w.]*|(?<!\\.)${words('import export from default const let var function return if else for of in while do switch case break continue new class extends interface type enum async await try catch finally throw typeof instanceof as satisfies')}(?!\\s*[:=?](?![=>]))`],
  css: [String.raw`\/\*[\s\S]*?\*\/`, `${quoted}|url\\([^)]*\\)`, String.raw`@[\w-]+|[^\s{};@/][^{};@]*?(?=\s*\{)`],
  html: ['<!--[\\s\\S]*?-->', quoted, '(?<=<\\/?)[A-Za-z][\\w-]*'],
  json: ['(?!)', `"(?:\\\\.|[^"\\\\\\n])*"(?!\\s*:)`, `"(?:\\\\.|[^"\\\\\\n])*"(?=\\s*:)`],
  python: ['#[^\\n]*', `"""[\\s\\S]*?"""|'''[\\s\\S]*?'''|${quoted}`, `(?<!\\.)${words('import from as def class return if elif else for in while break continue with try except finally raise lambda yield async await not and or is None True False pass')}`],
  swift: [String.raw`\/\*[\s\S]*?\*\/|\/\/[^\n]*`, quoted, `(?<!\\.)${words('import let var func struct class enum protocol extension return if else guard for in while switch case break continue self init some any async await try throws throw private public static')}(?!\\s*:)`],
  shell: ['(?<=^|\\s)#[^\\n]*', quoted, '(?!)'],
};
/** Code as lines of pieces. It is a colouring, not a check that the code is right. */
export function paint(code: string, language: Language): Bit[][] {
  const out: Bit[][] = [[]];
  const add = (text: string, kind?: Bit['kind']) => text.split('\n').forEach((part, i) => { if (i) out.push([]); if (part) out.at(-1)!.push(kind ? { text: part, kind } : { text: part }); });
  // One it does not know, from a file or a server, is plain.
  if (language === 'text' || !Object.hasOwn(rules, language)) { add(code); return out; }
  const [quiet, plain, strong] = rules[language];
  let from = 0;
  for (const m of code.matchAll(new RegExp(`(${quiet})|(${plain})|(${strong})`, 'gm'))) {
    add(code.slice(from, m.index));
    add(m[0], m[1] !== undefined ? 'quiet' : m[3] !== undefined ? 'strong' : undefined);
    from = m.index + m[0].length;
  }
  add(code.slice(from));
  return out;
}
