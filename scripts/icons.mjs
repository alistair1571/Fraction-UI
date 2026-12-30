// Writes components/icon/icons.ts from a local copy of lucide-react. Run: node scripts/icons.mjs <path to lucide-react>
import { readFileSync, writeFileSync } from 'node:fs';
const from = process.argv[2];
const names = { add: 'plus', attach: 'paperclip', back: 'arrow-left', bad: 'thumbs-down', bag: 'shopping-bag', bold: 'bold', calendar: 'calendar', captions: 'captions', card: 'credit-card', check: 'check', close: 'x', code: 'code', copy: 'copy', dark: 'moon', delete: 'trash-2', download: 'download', drag: 'grip-vertical', dropper: 'pipette', edit: 'pencil', error: 'circle-alert', expand: 'chevron-down', external: 'arrow-up-right', file: 'file', filter: 'list-filter', folder: 'folder', opened: 'folder-open', forward: 'chevron-right', full: 'maximize', good: 'thumbs-up', heading: 'heading', hide: 'eye-off', home: 'house', info: 'info', italic: 'italic', link: 'link', list: 'list', lock: 'lock', mail: 'mail', menu: 'menu', microphone: 'mic', more: 'ellipsis', muted: 'volume-x', notifications: 'bell', numbers: 'list-ordered', pause: 'pause', picture: 'image', pin: 'map-pin', play: 'play', previous: 'chevron-left', public: 'globe', quote: 'text-quote', react: 'smile', refresh: 'refresh-cw', remove: 'minus', scan: 'qr-code', search: 'search', send: 'arrow-up', settings: 'settings', show: 'eye', smaller: 'minimize', sound: 'volume-2', star: 'star', success: 'circle-check', table: 'table', undo: 'undo-2', unlock: 'lock-open', upload: 'upload', user: 'user', warning: 'triangle-alert' };
/** Reads an icon's data, following files that only point to a renamed icon. */
function load(name) {
  const src = readFileSync(`${from}/dist/esm/icons/${name}.mjs`, 'utf8');
  const data = /const __iconData = (\{[\s\S]*?\n\});/.exec(src);
  if (data) return Function(`return ${data[1]}`)();
  const next = /from '\.\/([\w-]+)\.mjs'/.exec(src);
  if (!next) throw Error(`Cannot read ${name}`);
  return load(next[1]);
}

const row = ([k, f]) => `  ${k}: [${load(f).node.map(([t, { key, ...a }]) => { if (!['path', 'circle', 'rect', 'line', 'polyline'].includes(t)) throw Error(t); return `['${t}', ${JSON.stringify(a)}]`; }).join(', ')}],\n`;
const note = 'Lucide 1.61.0 (ISC, see LICENSE-lucide.txt). Written by scripts/icons.mjs';
writeFileSync('components/icon/icons.ts', `// ${note}: names are meanings, so the drawings can change.\nexport type IconNode = readonly [tag: 'path' | 'circle' | 'rect' | 'line' | 'polyline', attrs: Readonly<Record<string, string>>];\n\nexport const icons = {\n${Object.entries(names).map(row).join('')}} as const satisfies Record<string, readonly IconNode[]>;\n\nexport type IconName = keyof typeof icons;\n`);

// Icons only the documentation pages need, kept out of the components so they add no weight to a project.
const site = { dark: 'moon', light: 'sun', phone: 'smartphone', full: 'maximize-2', fit: 'scan', page: 'file-text', code: 'file-code', source: 'code-xml', adjust: 'sliders-horizontal', back: 'chevron-left', go: 'arrow-right', panel: 'panel-left', box: 'box', later: 'layers', agent: 'sparkles', terminal: 'terminal', docs: 'book-open', palette: 'palette', blocks: 'layout-panel-top', screens: 'monitor', charts: 'chart-column' };
writeFileSync('site/icons.ts', `// ${note}. For the documentation pages only.\nimport type { IconNode } from '../components/icon/icons';\n\nexport const extra = {\n${Object.entries(site).map(row).join('')}} as const satisfies Record<string, readonly IconNode[]>;\n`);
