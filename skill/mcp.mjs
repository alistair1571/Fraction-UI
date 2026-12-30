#!/usr/bin/env node
// The Fraction MCP server: finds, reads, adds and checks components. Talks over stdin and stdout, and needs nothing installed.
// It writes only inside the project folder it is given, through add.mjs and brand.mjs. measure_page saves its pictures in a temporary folder.
import { execFile } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { keyNow, NoPro, pull, site } from './key.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const at = (...p) => join(here, '..', ...p);
const read = (...p) => readFileSync(at(...p), 'utf8');
const manifest = JSON.parse(read('assets', 'files.json'));
const versions = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];

const kebab = (s) => s.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
const plain = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const names = Object.keys(manifest.web);
/** List Row, list-row, ListRow and the name of a part all find the same component. */
const find = (name) => names.find((n) => plain(n) === plain(name)) ?? names.find((n) => manifest.web[n].exports.some((e) => plain(e) === plain(name)));
/** Each component's part of the catalogue. */
const catalogue = read('references', 'catalogue.md');
const entries = Object.fromEntries(catalogue.split(/\n(?=## )/).map((part) => [part.slice(3, part.indexOf('\n')), part]).filter(([n]) => names.includes(n)));
const rules = catalogue.slice(catalogue.indexOf('## Spacing names'));

class Wrong extends Error {}
const component = (name) => find(String(name)) ?? (() => {
  const near = search(String(name)).slice(0, 5);
  throw new Wrong(`There is no ${name}.${near.length ? ` Closest: ${near.join(', ')}.` : ''} Use find_components to look by purpose.`);
})();
/** Words people use for things that go by another name here. */
const also = {
  modal: 'Dialog', popup: 'Dialog Popover', drawer: 'Sheet', dropdown: 'Select Menu', snackbar: 'Toast', notification: 'Toast NotificationList', banner: 'AnnouncementBar Alert', toggle: 'Switch', loading: 'Skeleton Progress', loader: 'Skeleton Progress', spinner: 'Progress Skeleton',
  confirm: 'Dialog Button', confirmation: 'Dialog Button', delete: 'Dialog Button', navbar: 'SiteHeader TabBar', nav: 'SiteHeader Sidebar TabBar', navigation: 'SiteHeader Sidebar TabBar', faq: 'Accordion', tag: 'Badge TagInput', pill: 'Badge ChipGroup', label: 'Badge FormField', textarea: 'Input', textbox: 'Input', search: 'Combobox CommandMenu', autocomplete: 'Combobox', wizard: 'Stepper', cart: 'Basket', checkout: 'PaymentFlow Basket', pie: 'DonutChart', graph: 'LineChart BarChart', chart: 'LineChart BarChart', trend: 'LineChart Sparkline', kpi: 'MetricCard', stat: 'MetricCard FiguresRow', login: 'SignInForm', layout: 'Stack Card', spacing: 'Stack', heading: 'Text', title: 'Text', paragraph: 'Text', kanban: 'Board', grid: 'Table PhotoGrid', price: 'PricingTable', map: 'MapView', pdf: 'DocumentViewer', editor: 'RichTextEditor', footer: 'SiteFooter', header: 'SiteHeader PageHeader', upload: 'FileDropzone', phone: 'Input', avatar: 'Avatar AvatarGroup',
};
/** A word counts for more the fewer components mention it. */
function search(query) {
  const words = query.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1).map((w) => ({ w, stem: w.length > 4 ? w.replace(/(ing|es|s)$/, '') : w }));
  const total = Object.fromEntries(names.map((n) => [n, 0]));
  const add = (test, worth) => { const hit = names.filter(test); for (const n of hit) total[n] += worth * Math.log(1 + names.length / hit.length); };
  for (const { w, stem } of words) {
    const word = new RegExp(`\\b${stem}`, 'i');
    add((n) => plain(n) === stem || plain(n) === w, 8);
    add((n) => kebab(n).split('-').some((x) => x.startsWith(stem)), 3);
    add((n) => word.test(entries[n].split('\n')[1]), 2);
    add((n) => word.test(entries[n]), 0.5);
    for (const [i, n] of (also[w] ?? also[stem] ?? '').split(' ').entries()) if (n in total) total[n] += 20 - 4 * i;
  }
  const whole = plain(query);
  if (whole) add((n) => plain(n) === whole, 20);
  return names.filter((n) => total[n] > 0).sort((a, b) => total[b] - total[a]);
}
const folder = (p) => {
  if (typeof p !== 'string' || !isAbsolute(p)) throw new Wrong('project must be the full path of the project folder.');
  if (!existsSync(p)) throw new Wrong(`${p} does not exist.`);
  return p;
};
/** Runs one of the scripts beside this file. Its own words are the answer, whether or not it found something. */
const run = (script, args, failed = (code) => code !== 0) => new Promise((done) => {
  execFile(process.execPath, [join(here, script), ...args], { encoding: 'utf8', maxBuffer: 1 << 24 }, (e, out, err) => done({ text: `${out}${err}`.trim() || String(e ?? 'Done'), isError: failed(e ? e.code : 0) }));
});
const text = { type: 'string' };
const jobs = [...readdirSync(at('references', 'jobs')).map((f) => f.replace('.md', '')), ...(manifest.proJobs ?? [])].sort();
const proJobs = manifest.proJobs ?? [];
const web = (x) => { if (!/^(https?|file):\/\//.test(String(x))) throw new Wrong('address must be a whole address, such as http://localhost:3000/orders.'); return String(x); };
const project = { ...text, description: 'Full path of the project folder, the one with package.json' };

const tools = [
  {
    name: 'find_components', title: 'Find components', readOnly: true,
    description: 'Lists Fraction components by what they are for. Use before building any screen. With no query it lists all of them.',
    input: { query: { ...text, description: 'What it is for, in a word or two, such as "date" or "empty list"' } },
    run: ({ query }) => {
      const found = query ? search(query).slice(0, 12) : names;
      if (!found.length) return `Nothing fits "${query}". Try another word, or call it with no query to see all ${names.length}.`;
      return `${query ? 'Best first. ' : ''}Read one with get_component before using it.\n\n${found.map((n) => `- ${n}: ${entries[n].split('\n')[1]}`).join('\n')}${found.some((n) => manifest.web[n].pro) && !keyNow() ? `\n\nThose marked Pro need a licence key, from ${site}/pricing. Never rebuild one from its page: use a free one, or ask.` : ''}`;
    },
  },
  {
    name: 'get_component', title: 'Read a component', readOnly: true,
    description: 'The full page of one Fraction component: props, examples, states, the common mistake and accessibility. Props are few and exact, so read this and do not guess.',
    input: { name: { ...text, description: 'Such as Button, or List Row' }, source: { type: 'boolean', description: 'Add the source code too. Only for reading: to get it into a project use add_components' }, platform: { ...text, enum: ['web', 'native'] } }, required: ['name'],
    run: async ({ name, source, platform = 'web' }) => {
      const n = component(name);
      const page = read('references', 'components', `${kebab(n)}.md`);
      if (!source) return page;
      if (!manifest[platform]?.[n]) throw new Wrong(`${n} is for web only.`);
      const pro = manifest[platform][n].pro ? await (await pull(`source/${platform}/${n}.json`, n)).json() : undefined;
      const own = (pro ?? manifest[platform][n]).files.filter((f) => f.startsWith(`${kebab(n)}/`) && !f.endsWith('.txt'));
      return `${page}\n\n## Source\n${own.map((f) => `\n${f}\n\n\`\`\`${f.split('.').pop()}\n${pro ? pro.source[f] : read('assets', 'components', f)}\n\`\`\``).join('\n')}`;
    },
  },
  {
    name: 'get_guide', title: 'Read a guide', readOnly: true,
    description: 'How to build with Fraction. start: the way of working, read first. tokens: spacing and colour names and the rules of the style. setup: the one-off steps in a project, and brands. screens: how common screens are laid out. motion: how things move.',
    input: { topic: { ...text, enum: ['start', 'tokens', 'setup', 'screens', 'motion'] } }, required: ['topic'],
    run: ({ topic }) => {
      if (topic === 'start') return read('SKILL.md').replace(/^---[\s\S]*?---\n/, '');
      if (topic === 'tokens') return rules;
      if (!['setup', 'screens', 'motion'].includes(topic)) throw new Wrong('topic is start, tokens, setup, screens or motion.');
      return read('references', `${topic}.md`);
    },
  },
  {
    name: 'get_job', title: 'Read how to do a job', readOnly: true,
    description: 'The steps for a larger job, start to finish. page: build a whole page. brand: put a brand on from a website, Figma or a guide. move: move an existing interface onto Fraction. check: audit a project. responsive: make a page fit every screen. access: keyboard, screen readers and contrast. motion: get the movement right. stress: try the worst content. Read it before starting that job.',
    input: { job: { ...text, enum: jobs } }, required: ['job'],
    run: async ({ job }) => {
      if (!jobs.includes(job)) throw new Wrong(`job is one of ${jobs.join(', ')}.`);
      return (proJobs.includes(job) ? await (await pull(`jobs/${job}.md`, `The ${job} job`)).text() : read('references', 'jobs', `${job}.md`)).replace(/`<skill>` is .*\n/, `\`<skill>\` is ${at()}. The scripts are tools here too: add_components, check_project, measure_page, sample_site and apply_brand.\n`);
    },
  },
  {
    name: 'add_components', title: 'Add components',
    description: 'Copies Fraction components into a project, with the files, theme and fonts they need. Leaves files that someone changed alone unless update is true.',
    input: { project, components: { type: 'array', items: text, minItems: 1, description: 'Such as ["Button", "Card"], or ["all"]' }, platform: { ...text, enum: ['web', 'native'], description: 'Left out, it is worked out from package.json' }, update: { type: 'boolean', description: 'Replace files that differ. Look at the differences first' } }, required: ['project', 'components'],
    run: ({ project: p, components, platform, update }) => {
      if (!Array.isArray(components) || !components.length) throw new Wrong('components must be a list of names.');
      const wanted = components.map((c) => (c === 'all' ? c : component(c)));
      // 2 means that it left changed files alone, which is an answer and not a fault.
      return run('add.mjs', [folder(p), ...wanted, ...(platform ? ['--platform', platform] : []), ...(update ? ['--update'] : [])], (code) => code !== 0 && code !== 2);
    },
  },
  {
    name: 'check_project', title: 'Check a project', readOnly: true,
    description: 'Finds hard-coded colours, type and spacing, bare HTML elements, other UI kits and missing set-up. Run before saying that work on a screen is done.',
    input: { project, paths: { type: 'array', items: text, description: 'Only these files or folders. Left out, it is the whole project' } }, required: ['project'],
    run: ({ project: p, paths = [] }) => run('check.mjs', [folder(p), ...paths.map(String)], (code) => typeof code !== 'number'),
  },
  {
    name: 'measure_page', title: 'Measure a page', readOnly: true,
    description: 'Opens a running page in a clean Chrome and measures it: sideways scrolling, cut-off words, small targets, keyboard focus, names, contrast, movement, and what breaks when content grows. Saves pictures at each width, light and dark, and says where. Run it on every page you built, and look at the pictures. Presses only Tab, unless press is given.',
    input: { address: { ...text, description: 'Such as http://localhost:3000/orders' }, only: { type: 'array', items: { ...text, enum: ['layout', 'touch', 'focus', 'names', 'contrast', 'motion', 'stress'] }, description: 'Only these checks. Left out, all of them' }, widths: { type: 'array', items: { type: 'number' }, description: 'Left out, 360, 768 and 1280' }, press: { ...text, description: 'Something to press first, such as Filters, or More > Rename. It really presses, so never something that sends, pays or deletes' } }, required: ['address'],
    run: ({ address, only, widths, press }) => run('measure.mjs', [web(address), ...(only?.length ? ['--only', only.join(',')] : []), ...(widths?.length ? ['--widths', widths.join(',')] : []), ...(press ? ['--press', String(press)] : [])], (code) => code !== 0 && code !== 1),
  },
  {
    name: 'sample_site', title: 'Read the look of a site', readOnly: true,
    description: 'Reads the colours, fonts and corners of a website the user owns, by the job each does, and drafts a brand file to correct. See get_job brand.',
    input: { addresses: { type: 'array', items: text, minItems: 1, maxItems: 4, description: 'One to four pages of the same site' } }, required: ['addresses'],
    run: ({ addresses }) => { if (!Array.isArray(addresses) || !addresses.length) throw new Wrong('addresses must be a list.'); return run('sample.mjs', addresses.map(web)); },
  },
  {
    name: 'apply_brand', title: 'Put a brand on',
    description: "Works out every token from a brand's JSON file, checks that it can be read, and writes the theme into the project. The format is in get_guide setup.",
    input: { project, file: { ...text, description: 'Full path of the brand JSON file' } }, required: ['project', 'file'],
    run: ({ project: p, file }) => {
      if (!isAbsolute(String(file)) || !existsSync(file)) throw new Wrong('file must be the full path of a brand JSON file.');
      return run('brand.mjs', [folder(p), file]);
    },
  },
];

const list = tools.map((t) => ({
  name: t.name, title: t.title, description: t.description,
  inputSchema: { type: 'object', properties: t.input, required: t.required ?? [], additionalProperties: false },
  annotations: { readOnlyHint: !!t.readOnly, destructiveHint: false, idempotentHint: true, openWorldHint: false },
}));
const instructions = 'Fraction is the design system for React and React Native interfaces. Before building a screen in a project that uses it (its style is named vellum), call get_guide with start, then find_components and get_component for what you need. Add components with add_components and never write a substitute. For a whole page, a brand, a move or an audit, read get_job first. Finish with check_project and measure_page.';

const send = (message) => process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`);
async function answer({ id, method, params = {} }) {
  if (method === 'initialize') return { protocolVersion: versions.includes(params.protocolVersion) ? params.protocolVersion : versions[0], capabilities: { tools: {} }, serverInfo: { name: 'fraction', title: 'Fraction', version: JSON.parse(readFileSync(at('assets', 'online.json'), 'utf8')).version }, instructions };
  if (method === 'ping') return {};
  if (method === 'tools/list') return { tools: list };
  if (method === 'tools/call') {
    const tool = tools.find((t) => t.name === params.name);
    if (!tool) throw Object.assign(new Error(`There is no tool ${params.name}`), { code: -32602 });
    try {
      const args = params.arguments ?? {};
      const missing = (tool.required ?? []).filter((k) => args[k] === undefined);
      if (missing.length) throw new Wrong(`Missing: ${missing.join(', ')}.`);
      const out = await tool.run(args);
      return typeof out === 'string' ? { content: [{ type: 'text', text: out }] } : { content: [{ type: 'text', text: out.text }], isError: out.isError };
    } catch (e) {
      // Said in words, so that the agent can put it right.
      return { content: [{ type: 'text', text: e.message }], isError: true };
    }
  }
  throw Object.assign(new Error(`${method} is not supported`), { code: -32601 });
}

createInterface({ input: process.stdin }).on('line', async (line) => {
  if (!line.trim()) return;
  let message;
  try { message = JSON.parse(line); } catch { send({ id: null, error: { code: -32700, message: 'Not JSON' } }); return; }
  // Without an id it is a notice, and those get no answer.
  if (message.id === undefined || !message.method) return;
  try { send({ id: message.id, result: await answer(message) }); } catch (e) { send({ id: message.id, error: { code: e.code ?? -32603, message: e.message } }); }
});
