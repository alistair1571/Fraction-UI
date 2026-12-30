import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';

export const kebab = (s: string) => s.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
/** The name people read: ListRow becomes List Row. Code keeps the joined one. */
export const spaced = (s: string) => s.replace(/([a-z])([A-Z])/g, '$1 $2').replace(' Of ', ' of ').replace(' To ', ' to ').replace(' Or ', ' or ').replace(' In Place', ' in Place').replace('Json', 'JSON').replace('Api ', 'API ');

/** Every file a component needs on one platform, found by following its imports. */
export function filesFor(name: string, platform: 'web' | 'native'): { files: string[]; packages: string[] } {
  const files = new Set<string>();
  // JSX needs React even where a file does not import it by name.
  const packages = new Set<string>(['react']);
  const visit = (path: string) => {
    if (files.has(path)) return;
    files.add(path);
    if (!path.endsWith('.css')) for (const [, from] of readFileSync(path, 'utf8').matchAll(/(?:from |import |import\()'([^']+)'/g)) {
      if (!from!.startsWith('.')) { packages.add(from!.split('/')[0]!); continue; }
      const base = normalize(join(dirname(path), from!));
      visit([base, `${base}.ts`, `${base}.tsx`].find((p) => /\.\w+$/.test(p) && existsSync(p))!);
    }
  };
  visit(`components/${kebab(name)}/${kebab(name)}.${platform}.tsx`);
  // The index file gives out DesignSystem too.
  visit(`components/shared/provider.${platform}.tsx`);
  if (platform === 'web') files.add('components/shared/base.css');
  return { files: [...files].sort(), packages: [...packages].sort() };
}

/** The index file a project starts with when it copies one component by hand. Later components add a line. */
export function indexFor(name: string, names: string[], platform: 'web' | 'native'): string {
  const file = kebab(name);
  const line = `export { ${names.join(', ')} } from './${file}/${file}.${platform}';`;
  const provider = `export { DesignSystem } from './shared/provider.${platform}';`;
  return platform === 'web' ? `import './shared/base.css';\n${provider}\n${line}\n` : `${provider}\n${line}\n`;
}

/** The styles a component draws with: its own, and those it shares, such as Input's box. */
export function cssFor(name: string): string {
  const dir = `components/${kebab(name)}`;
  const imports = (file: string) => [...readFileSync(file, 'utf8').matchAll(/(?:from|import) '(\.[^']+)'/g)].map(([, p]) => normalize(join(dirname(file), p!)));
  const own = imports(`${dir}/${kebab(name)}.web.tsx`);
  // Shared pieces may use other shared pieces.
  const seen = new Set<string>();
  const follow = (paths: string[]): string[] => paths.flatMap((p) => {
    if (seen.has(p)) return [];
    seen.add(p);
    const file = `${p}.tsx`;
    return p.startsWith('components/shared/') && existsSync(file) ? follow(imports(file)) : [p];
  });
  return [...new Set(follow(own).filter((p) => p.endsWith('.css')))].map((p) => readFileSync(p, 'utf8')).join('\n');
}

/** What a component's file exports: its own name, or the function that is called, then its parts and anything else that goes with it. */
export const exportsOf = (s: { name: string; hook?: string; also?: string[]; parts?: { name: string }[] }) => [s.hook ?? s.name, ...(s.parts ?? []).map((p) => p.name), ...(s.also ?? [])];
