import type { Spec } from './types.ts';

export const treeView: Spec = {
  name: 'TreeView', status: 'built',
  purpose: 'Things inside other things, such as folders and files, opened a level at a time.',
  useWhen: ['People made the levels themselves, or know them: folders, places, parts of a building.', 'There are three levels or more.'],
  avoidWhen: [
    { when: 'It is the menu of an app.', use: 'Sidebar' },
    { when: 'There are figures to compare at each level.', use: 'Table' },
    { when: 'It is data to inspect.', use: 'JsonViewer' },
    { when: 'It is a few questions with answers.', use: 'Accordion' },
  ],
  variants: [
    { name: 'to open', use: 'The default. One is current, such as the file on show.' },
    { name: 'to rearrange', use: 'With onMove. Things can be dragged into another folder. In an app they move with Move to, in the Menu.' },
  ],
  states: [
    { name: 'default', behaviour: 'One line each, 32 high, set in a little for each level. A thin line joins the things in one folder.' },
    { name: 'open', behaviour: 'The chevron points down and the folder icon opens.' },
    { name: 'current', behaviour: 'The word is in the ink colour on a grey tile. The folders above it are open.' },
    { name: 'fetching', behaviour: 'The chevron becomes a small spinner if it takes longer than a moment.' },
    { name: 'dragging', behaviour: 'The line lifts. The folder under it turns grey, and opens if people wait.' },
    { name: 'nothing inside', behaviour: 'Opens to one muted line: Nothing in here.' },
    { name: 'could not be fetched', behaviour: 'The folder stays open and says so in one muted line. Closing it and opening it again asks once more.' },
  ],
  required: {
    loading: { state: 'fetching' },
    empty: { page: 'With no items at all, put an EmptyState in its place.' },
    error: { state: 'could not be fetched' },
  },
  keyboard: [{ keys: ['↑', '↓'], does: 'Moves between lines.' }, { keys: ['→'], does: 'Opens a folder, then goes into it.' }, { keys: ['←'], does: 'Closes a folder, or goes up to the one it is in.' }, { keys: ['Enter'], does: 'Opens the file.' }, { keys: ['A', 'Z'], does: 'Typing the first letters goes to a name.' }, { keys: ['Ctrl', 'X'], does: 'Picks one up. Ctrl and V in a folder puts it down.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'Names it for screen readers: Project files.' },
    { name: 'items', type: '{ id: string; label: string; icon?: IconName; count?: number; items?: Item[] | null }[]', required: true, note: 'items makes it a folder. null is one that has not been fetched.' },
    { name: 'current', type: 'string', note: 'The id of the one that is open.' },
    { name: 'onOpen', type: '(id: string) => void', required: true, note: 'Something that is not a folder was pressed.' },
    { name: 'onFetch', type: '(id: string) => Promise<void>', note: 'A folder with null inside was opened. Put its items in when they arrive.' },
    { name: 'onMove', type: '(id: string, into: string | null) => Promise<boolean | void>', note: 'Return false and it goes back. null is the top level.' },
  ],
  tokens: ['border.card', 'border.divider', 'border.focus', 'color.action', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.sunken', 'color.surface', 'radius.button', 'shadow.overlay', 'size.controlSm', 'size.iconMd', 'size.row', 'space.group', 'space.inset', 'space.related', 'space.tight', 'text.button', 'text.caption', 'text.small', 'motion.effect', 'motion.effectFast', 'motion.moveFast'],
  usage: `<TreeView
  label="Project files"
  current={file}
  onOpen={setFile}
  items={[
    { id: 'plans', label: 'Plans', items: [
      { id: 'ground', label: 'Ground floor.pdf' },
      { id: 'roof', label: 'Roof.pdf' },
    ] },
    { id: 'quote', label: 'Quote.pdf' },
  ]}
/>`,
  examples: [
    { title: 'Fetched as it opens, and moved about', code: `<TreeView
  label="Archive"
  items={folders}
  onOpen={openFile}
  onFetch={fetchFolder}
  onMove={moveFile}
/>` },
  ],
  wrong: { code: `<TreeView label="Help" items={[{ id: 'pay', label: 'Paying', items: [{ id: 'late', label: 'Can I pay late?' }] }]} onOpen={openAnswer} />`, why: 'One level of questions. People have to open twice to read one answer.', instead: `<Accordion items={[{ title: 'Can I pay late?', content: answer }]} />` },
  accessibility: ['A real tree: one Tab stop, up and down between lines, right to open and left to close or go up.', 'Each line says its level, its place in the folder and if it is open.', 'Typing the first letters goes to a name.', 'Moving works without dragging: Move to, in its Menu, or cut and paste with the keyboard.'],
  motion: ['A folder opens with its height, its chevron turns, and what is below slides down with it.', 'The current tile glides to the line that was pressed.', 'A moved thing flies into its folder, and the gap closes behind it.'],
  responsive: ['On a phone, lines are 48 high and each level is set in less.', 'In an app, a deep tree goes one screen per folder instead. Use List for that.'],
  performance: ['Closed folders are not drawn.', 'With large trees, give null and fetch a folder when it is opened.'],
  notesForAI: ['All lines have an icon, or none do. Folders and files have theirs already.', 'Folders first, then files, each in order of name, unless people arrange them.', 'More than five levels means the structure needs changing, not the component.', 'Remember which folders were open.'],
};
