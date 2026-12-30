import type { Spec } from './types.ts';

export const tooltip: Spec = {
  name: 'Tooltip', status: 'built',
  purpose: 'Shows the name of an icon button when someone points at it.',
  useWhen: ['An IconButton on a wide screen, where there is no room for the word.', 'A shortcut people may want to learn.'],
  avoidWhen: [
    { when: 'People need it to finish the task. Show it.', use: 'FormField' },
    { when: 'There is room for the word.', use: 'Button' },
    { when: 'It explains something in more than a few words.', use: 'Accordion' },
  ],
  variants: [
    { name: 'default', use: 'A few words.' },
    { name: 'with a shortcut', use: 'The keys that do the same, after the words.' },
  ],
  states: [
    { name: 'hidden', behaviour: 'Nothing in the page.' },
    { name: 'shown', behaviour: 'Above the control, after a short wait on hover and at once on keyboard focus.' },
    { name: 'moving along', behaviour: 'Once one has shown, the next in the same toolbar shows with no wait.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Shows it at once when the control takes focus.' }, { keys: ['Esc'], does: 'Hides it and leaves focus where it is.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'The same words as the control’s own label.' },
    { name: 'children', type: 'ReactElement', required: true, note: 'One control that can take focus.' },
    { name: 'shortcut', type: 'string', note: 'Keys as people see them: ⌘K.' },
    { name: 'side', type: "'top' | 'bottom'", default: "'top'", note: 'Moves to the other side by itself when there is no room.' },
  ],
  tokens: ['border.control', 'color.canvas', 'color.ink', 'radius.button', 'space.related', 'space.tight', 'text.micro', 'motion.enterSmall', 'motion.leaveSmall'],
  usage: `<Tooltip label="Copy link">
  <IconButton icon="copy" label="Copy link" onPress={copyLink} />
</Tooltip>`,
  examples: [
    { title: 'With a shortcut', code: `<Tooltip label="Search" shortcut="⌘K">
  <IconButton icon="search" label="Search" onPress={openSearch} />
</Tooltip>` },
  ],
  wrong: { code: `<Tooltip label="Must be 8 characters with a number">
  <IconButton icon="info" label="Help" onPress={none} />
</Tooltip>`, why: 'A rule people need, hidden where phones cannot show it.', instead: `<Tooltip label="Show password">
  <IconButton icon="show" label="Show password" onPress={show} />
</Tooltip>` },
  accessibility: ['The control keeps its own label. The tooltip repeats it for people who can see, so it is hidden from screen readers.', 'It also shows on keyboard focus, and Escape hides it.', 'It stays while the pointer is over it, so it can be read at high zoom.'],
  motion: ['Waits half a second on hover, then unrolls away from what it names.'],
  responsive: ['Never on touch screens, where nothing can hover. React Native draws only the control.'],
  performance: ['One is shared by the whole page.'],
  notesForAI: ['If a phone user would miss something, it does not belong in a tooltip.', 'Never put one on plain text, and never use an info icon to hold one.', 'Do not add one to a Button. It already has words.'],
};
