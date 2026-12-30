// What breaks only on a phone. The native tests run through react-native-web, which allows both of these; iOS does not.
import { readdirSync, readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const files = readdirSync('components', { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f) && !/\.web\.tsx?$/.test(f));

/** The parts whose style mixes a value moved by the phone (useNativeDriver) with one moved by script (layout: true). */
function mixed(name: string, text: string): string[] {
  const file = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const walk = (n: ts.Node, see: (n: ts.Node) => void): void => { see(n); ts.forEachChild(n, (c) => walk(c, see)); };
  const known: ts.VariableDeclaration[] = [];
  walk(file, (n) => { if (ts.isVariableDeclaration(n) && n.initializer && ts.isIdentifier(n.name)) known.push(n); });
  const inside = (n: ts.Node): ts.Node => { let p = n.parent; while (!ts.isBlock(p) && !ts.isSourceFile(p) && !ts.isArrowFunction(p)) p = p.parent; return p; };
  /** The nearest one of that name that can be seen from here. */
  const find = (id: ts.Identifier) => known.filter((d) => (d.name as ts.Identifier).text === id.text && inside(d).pos <= id.pos && inside(d).end >= id.end).sort((a, b) => inside(b).pos - inside(a).pos)[0];
  const ways = (node: ts.Node, deep = 0, out = new Set<string>()): Set<string> => {
    if (deep < 6) walk(node, (n) => {
      if (!ts.isIdentifier(n) || (ts.isPropertyAccessExpression(n.parent) && n.parent.name === n) || (ts.isPropertyAssignment(n.parent) && n.parent.name === n)) return;
      const from = find(n)?.initializer;
      if (!from) return;
      const says = from.getText();
      if (ts.isCallExpression(from) && says.startsWith('useFollow(')) {
        const last = from.arguments.at(-1)!;
        out.add(/\blayout\b/.test(ts.isIdentifier(last) ? find(last)?.initializer?.getText() ?? '' : last.getText()) ? 'script' : 'phone');
      } else if (/Animated\.Value\(/.test(says)) {
        const run = new RegExp(`Animated\\.(?:timing|spring|decay)\\(\\s*${n.text}\\b[^;]*?useNativeDriver: (true|false)`).exec(text);
        if (run) out.add(run[1] === 'true' ? 'phone' : 'script');
      } else if (/\.interpolate\(|Animated\.(add|multiply|subtract)/.test(says)) ways(from, deep + 1, out);
    });
    return out;
  };
  const bad: string[] = [];
  walk(file, (n) => {
    if (!(ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) || !n.tagName.getText().startsWith('Animated')) return;
    const style = n.attributes.properties.find((p) => p.name?.getText() === 'style');
    if (style && ways(style).size > 1) bad.push(`${name}:${file.getLineAndCharacterOfPosition(n.getStart()).line + 1}`);
  });
  return bad;
}

describe('on a real phone', () => {
  it('uses nothing that the engine in React Native lacks', () => {
    const lacks = /\.(toSorted|toReversed|toSpliced)\(|\b(Object|Map)\.groupBy\(|Array\.fromAsync\(|Promise\.withResolvers\(/;
    expect(files.flatMap((f) => readFileSync(`components/${f}`, 'utf8').split('\n').flatMap((l, i) => (lacks.test(l) ? [`${f}:${i + 1}`] : [])))).toEqual([]);
  });
  it('finds a part moved in two ways', () => {
    const part = (how: string) => `const A = () => { const left = useFollow(1, 'move', { layout: true }), seen = useFollow(1, 'effect'${how}); return <Animated.View style={{ left, opacity: seen }} />; };`;
    expect(mixed('a.tsx', part(''))).toEqual(['a.tsx:1']);
    expect(mixed('a.tsx', part(', { layout: true }'))).toEqual([]);
  });
  it('moves each part in one way only', () => {
    expect(files.filter((f) => f.endsWith('.native.tsx')).flatMap((f) => mixed(f, readFileSync(`components/${f}`, 'utf8')))).toEqual([]);
  });
});
