// The specs and the code must say the same thing.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { vellum } from '../themes/vellum.ts';
import { cssFor, exportsOf } from '../scripts/files.ts';
import { specs } from '../specs/index.ts';
import { spaceTokens, textTokens, colorTokens } from '../tokens/contract.ts';

const kebab = (s: string) => s.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
const camel = (s: string) => s.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
const dir = (name: string) => `components/${kebab(name)}`;
const read = (p: string) => readFileSync(p, 'utf8');

const files = [...specs.map((s) => `${dir(s.name)}/${kebab(s.name)}.props.ts`), 'components/shared/types.ts'];
const program = ts.createProgram(files, { strict: true, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, jsx: ts.JsxEmit.ReactJSX, skipLibCheck: true });
const checker = program.getTypeChecker();

function exported(file: string, name: string): ts.Type {
  const source = program.getSourceFile(file)!;
  const symbol = checker.getExportsOfModule(checker.getSymbolAtLocation(source)!).find((s) => s.name === name);
  if (!symbol) throw new Error(`${file} does not export ${name}`);
  return checker.getDeclaredTypeOfSymbol(symbol);
}
/** Every prop, whether it can be left out, and its choices when it is a fixed list. */
function shape(type: ts.Type) {
  const variants = type.isUnion() ? type.types : [type];
  const names = new Set(variants.flatMap((v) => v.getProperties().map((p) => p.name)));
  return Object.fromEntries([...names].map((n) => {
    const found = variants.map((v) => v.getProperty(n));
    const required = found.every((p) => p && !(p.flags & ts.SymbolFlags.Optional));
    const parts = found.flatMap((p) => { if (!p) return []; const t = checker.getTypeOfSymbol(p); return t.isUnion() ? t.types : [t]; });
    const choices = [...new Set(parts.filter((t) => t.isStringLiteral() || t.isNumberLiteral()).map((t) => String((t as ts.LiteralType).value)))].sort();
    return [n, { required, choices }];
  }));
}
const written = (type: string) => (/^(('[\w]+'|\d)( \| )?)+$/.test(type) ? type.split(' | ').map((x) => x.replace(/'/g, '')).sort() : []);

describe.each(specs.map((s) => [s.name, s] as const))('%s', (name, spec) => {
  const props = `${dir(name)}/${kebab(name)}.props.ts`;

  it('has the props its spec lists, and no others', () => {
    for (const part of [{ name, props: spec.props }, ...(spec.parts ?? [])]) {
      const code = shape(exported(props, `${part.name}Props`));
      expect(Object.keys(code).sort()).toEqual(part.props.map((p) => p.name).sort());
      for (const p of part.props) {
        expect([p.name, code[p.name]!.required]).toEqual([p.name, !!p.required]);
        if (written(p.type).length) expect([p.name, code[p.name]!.choices]).toEqual([p.name, written(p.type)]);
      }
    }
  });

  it('uses the tokens its spec lists', () => {
    const css = [...cssFor(name).matchAll(/var\(--(color|text|space|radius|size|border|shadow|motion)-([\w-]+)\)/g)]
      .map(([, g, n]) => `${g}.${camel(n!.replace(/-(tracking|case)$/, ''))}`)
      .filter((t) => !['motion.step', 'motion.pressScale'].includes(t));
    expect([...new Set(css)].sort()).toEqual([...new Set(spec.tokens)].sort());
    if (spec.webOnly) return;
    // Native names a few sizes through helpers, so it is checked for extras only.
    const native = [...read(`${dir(name)}/${kebab(name)}.native.tsx`).matchAll(/\bt\.(color|text|space|radius|border|shadow)\.(\w+)/g)].map(([, g, n]) => `${g}.${n}`);
    expect([...new Set(native)].filter((t) => !spec.tokens.includes(t))).toEqual([]);
  });

  it('exists for web and native', () => {
    for (const platform of spec.webOnly ? ['web'] : ['web', 'native']) expect(existsSync(`${dir(name)}/${kebab(name)}.${platform}.tsx`)).toBe(true);
    for (const index of spec.webOnly ? ['components/index.ts'] : ['components/index.ts', 'components/index.native.ts']) for (const n of exportsOf(spec)) expect(read(index)).toMatch(new RegExp(`\\b${n}\\b`));
  });
});

describe('motion', () => {
  const css = readdirSync('components', { recursive: true }).map(String).filter((f) => f.endsWith('.css'));
  const effects = /^(color|background|background-color|border-color|outline-color|opacity|box-shadow|font-weight|fill|fill-opacity|stroke|filter)$/;
  it.each(css)('%s uses the kind of token that fits what changes', (f) => {
    const text = read(`components/${f}`).replace(/\/\*[\s\S]*?\*\//g, '');
    const wrong = [...text.matchAll(/transition: ([^;}]+)/g)].flatMap(([, all]) => all!.split(/,(?![^(]*\))/)).map((x) => x.trim()).filter((x) => {
      const [, what = '', how = ''] = /^([\w-]+) var\(--motion-([\w-]+)\)/.exec(x) ?? [];
      if (!how) return !/^(none|visibility 0s)$/.test(x);
      return what !== 'visibility' && effects.test(what) !== how.startsWith('effect');
    });
    expect(wrong).toEqual([]);
  });
  it('is only bouncy under touch', () => {
    const { touch, ...rest } = vellum.motion;
    const past = (m: unknown) => (typeof m === 'object' ? (m as { curve: number[] }).curve[1]! > 1.1 : false);
    expect(past(touch)).toBe(true);
    expect(Object.values(rest).filter(past)).toEqual([]);
  });
  it('leaves faster than it comes', () => {
    const m = vellum.motion;
    expect(m.leave.ms).toBeLessThan(m.enter.ms);
    expect(m.leaveSmall.ms).toBeLessThan(m.enterSmall.ms);
  });
});

describe('no hard-coded styling', () => {
  const all = readdirSync('components', { recursive: true }).map(String).filter((f) => !f.includes('icons.ts'));
  it.each(all.filter((f) => f.endsWith('.css')))('%s', (f) => {
    const css = read(`components/${f}`).replace(/\/\*[\s\S]*?\*\//g, '').replace(/@media[^{]+\{/g, '');
    expect(css.match(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/gi) ?? []).toEqual([]);
    // 1px and 2px are allowed for underlines and the hidden-text trick only.
    expect((css.match(/[\w-]+:[^;{}]*?\d+px/g) ?? []).filter((x) => !/^(text-decoration-thickness|width|height): ?[12]px$/.test(x))).toEqual([]);
  });
  it.each(all.filter((f) => f.endsWith('.native.tsx')))('%s', (f) => {
    const code = read(`components/${f}`);
    expect(code.match(/#[0-9a-f]{6}\b|rgba?\(/gi) ?? []).toEqual([]);
    expect(code.match(/(?:padding|margin|gap|fontSize|lineHeight|borderRadius|borderWidth)\w*: -?[1-9]/g) ?? []).toEqual([]);
  });
});

it('repeats the contract names correctly for copied components', () => {
  const union = (n: string) => { const t = exported('components/shared/types.ts', n); return (t as ts.UnionType).types.map((x) => (x as ts.StringLiteralType).value).sort(); };
  expect(union('TextKind')).toEqual(Object.keys(textTokens).filter((k) => k !== 'button').sort());
  expect(union('Gap')).toEqual(Object.keys(spaceTokens).filter((k) => k !== 'inset').sort());
  for (const c of Object.keys(colorTokens)) expect(read('components/shared/theme.native.ts')).toContain(`'${c}'`);
});

describe('class names', () => {
  it('belong to one component each', () => {
    const owners = new Map<string, Set<string>>();
    for (const folder of readdirSync('components', { withFileTypes: true }).filter((d) => d.isDirectory())) {
      for (const f of readdirSync(`components/${folder.name}`).filter((x) => x.endsWith('.css'))) {
        // The first name of a rule is the one it styles from. A name with something after it reaches into another component on purpose.
        for (const m of read(`components/${folder.name}/${f}`).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(?:^|[}\n])\s*\.(ds-[a-z0-9-]+) \{/g)) owners.set(m[1]!, (owners.get(m[1]!) ?? new Set()).add(folder.name));
      }
    }
    expect([...owners].filter(([, x]) => x.size > 1).map(([name, x]) => `${name}: ${[...x].join(', ')}`)).toEqual([]);
  });
});

describe('private values and movements', () => {
  // A registered value and a movement belong to the whole page, so a second use of the name breaks the first.
  it('have one owner each', () => {
    const files = readdirSync('components', { recursive: true }).map(String).filter((f) => f.endsWith('.css')).map((f) => ({ folder: f.split('/')[0]!, css: read(`components/${f}`).replace(/\/\*[\s\S]*?\*\//g, '') }));
    const out: string[] = [];
    for (const { folder, css } of files) for (const [, name] of css.matchAll(/@property (--ds-[a-z-]+)/g)) for (const o of files) if (o.folder !== folder && new RegExp(`${name}(?![\\w-])`).test(o.css)) out.push(`${name}: ${folder}, ${o.folder}`);
    const made = files.flatMap(({ folder, css }) => [...css.matchAll(/@keyframes ([\w-]+)/g)].map((m) => [m[1]!, folder] as const));
    for (const [name, folder] of made) if (made.some(([n, f]) => n === name && f !== folder)) out.push(`${name}: ${folder}`);
    expect(out).toEqual([]);
  });
});

describe('shared files', () => {
  it('are never named like their own web or app version, which a phone would load in their place', () => {
    const all = readdirSync('components', { recursive: true }).map(String);
    const plain = new Set(all.filter((f) => /^[^.]+\.tsx?$/.test(f)).map((f) => f.replace(/\.tsx?$/, '')));
    // An index picks a platform on purpose.
    expect(all.filter((f) => /\.(web|native|ios|android)\.tsx?$/.test(f)).map((f) => f.replace(/\.(web|native|ios|android)\.tsx?$/, '')).filter((f) => f !== 'index' && plain.has(f))).toEqual([]);
  });
});
