import type { Spec } from './types.ts';

export const codeBlock: Spec = {
  name: 'CodeBlock', status: 'built',
  purpose: 'Code to read or copy, as a file, a part of one, or a command.',
  useWhen: ['Instructions for people who write code.', 'With several versions, a command for each package manager.'],
  avoidWhen: [
    { when: 'It is one short value to copy, such as a link.', use: 'CopyButton' },
    { when: 'It is data to look through.', use: 'JsonViewer' },
    { when: 'It is a key to press.', use: 'Kbd' },
  ],
  variants: [
    { name: 'code', use: 'The default. A few lines, with a copy button in the corner.' },
    { name: 'a file', use: 'With title. The name of the file on a line above.' },
    { name: 'a command', use: 'language="shell". One line with a muted $, which is not copied.' },
    { name: 'versions', use: 'Give code as a list. Names above it switch between npm, pnpm and yarn.' },
  ],
  states: [
    { name: 'default', behaviour: 'Even-width text on the grey background. Comments are muted, and names that matter are strong.' },
    { name: 'copied', behaviour: 'The copy icon becomes a tick for a moment, as in CopyButton.' },
    { name: 'lines picked out', behaviour: 'With lines. Those sit on a lighter band with a dark edge, and the rest fade a little.' },
    { name: 'long', behaviour: 'Over 20 lines it stops, and one button says Show all 64 lines.' },
    { name: 'wide', behaviour: 'Long lines scroll sideways inside it. They do not wrap.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the versions, the copy button, and the code when it scrolls.' }, { keys: ['←', '→'], does: 'Changes the version, or scrolls a wide block.' }],
  props: [
    { name: 'code', type: 'string | { label: string; code: string }[]', required: true, note: 'A list gives versions of the same thing. The choice is kept for every block on the site.' },
    { name: 'language', type: "'tsx' | 'css' | 'html' | 'json' | 'python' | 'swift' | 'shell' | 'text'", default: "'tsx'", note: 'How it is coloured. tsx covers JavaScript and TypeScript.' },
    { name: 'title', type: 'string', note: 'The file it goes in: app/layout.tsx.' },
    { name: 'lines', type: 'number[]', note: 'The ones to pick out. The first is 1.' },
    { name: 'numbers', type: 'boolean', default: 'false', note: 'Line numbers, when the words around it mention them.' },
  ],
  tokens: ['border.divider', 'border.focus', 'color.action', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.sunken', 'color.surface', 'radius.button', 'radius.card', 'size.controlSm', 'space.group', 'space.inset', 'space.related', 'space.tight', 'text.button', 'text.small', 'motion.effect', 'motion.effectFast', 'motion.moveFast'],
  usage: `<CodeBlock
  title="app/layout.tsx"
  code={layout}
  lines={[3]}
/>`,
  examples: [
    { title: 'A command to install', code: `<CodeBlock
  language="shell"
  code={[
    { label: 'npm', code: 'npm install vellum' },
    { label: 'pnpm', code: 'pnpm add vellum' },
    { label: 'yarn', code: 'yarn add vellum' },
  ]}
/>` },
  ],
  wrong: { code: `<CodeBlock language="text" code="https://northside.co/join/8FK2" />`, why: 'A link for anyone to share, dressed as code.', instead: `<Stack direction="row" gap="related">
  <Text>northside.co/join/8FK2</Text>
  <CopyButton value="https://northside.co/join/8FK2" about="the invite link" />
</Stack>` },
  accessibility: ['The copy button is always there, not only on hover, and says that it worked.', 'When it scrolls it can be focused and moved with the arrow keys, and has a name.', 'Line numbers and the $ are neither read nor copied.', 'Versions are Tabs, with arrow keys between them.'],
  motion: ['The copy icon turns into a tick that draws itself.', 'The tile slides from npm to pnpm, and the height eases if the new one is longer. Every other block on the page follows.', 'Show all opens downwards with its height.'],
  responsive: ['It fills the width it is given, and long lines scroll inside it.'],
  performance: ['Colouring is a small function of our own, run once. On a site it can run on the server.', 'No library is added.'],
  notesForAI: ['Only for people who write code. Everyone else gets a button that does it.', 'Show the smallest part that works. Leave the rest out with a comment.', 'One command to a block, so each can be copied by itself.', 'Never put a real key or password in it. Write YOUR_KEY.', 'The code has to run. Do not write an example you have not checked.'],
};
