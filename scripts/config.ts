import { homedir } from 'node:os';
import { readFileSync } from 'node:fs';

/** Names and addresses, in one place. Change them here and rebuild. */
export const registry = '@fraction';
export const importPath = '@/components/ds';
export const repository = 'https://github.com/alistair1571/Fraction-UI';
export const version = (JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }).version;
/** Where dist/web is online. Empty it to have everything point at this folder instead. */
export const site: string = 'https://fractionui.com';
export const published = site !== '';
/** This folder, as people type it. Only for output that git ignores, because it differs on every computer. */
export const here = process.cwd().replace(homedir(), '~');
/** The command that runs the tools on any computer. npx keeps what it fetched by address, so the version in it makes a new release arrive. */
export const cli = `npx -y ${site}/cli/${version}`;
/** One of the tools, as it is typed: tool('add') + ' . Badge'. */
export const tool = (name: string, folder = here) => (published ? `${cli} ${name}` : `node ${folder}/dist/skill/fraction/scripts/${name}.mjs`);
/** How an agent's settings start the MCP server. */
export const server = published ? { command: 'npx', args: ['-y', `${site}/cli/${version}`, 'mcp'] } : { command: 'node', args: [`${process.cwd()}/dist/skill/fraction/scripts/mcp.mjs`] };
/** Who sells Fraction Pro. By law a buyer has to be told, so fill this in before taking money. It goes on the licence and privacy pages. */
export const seller = { name: '', address: '', email: '' };
/** How the shadcn command finds one item. A full address works in any project, with nothing to register first. */
export const address = (id: string, folder = here) => `${published ? site : `${folder}/dist/public`}/r/${id}.json`;
