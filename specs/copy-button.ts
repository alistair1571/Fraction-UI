import type { Spec } from './types.ts';

export const copyButton: Spec = {
  name: 'CopyButton', status: 'built',
  purpose: 'Copies one thing, and says in its own place that it worked.',
  useWhen: ['A link, code, reference or address people take somewhere else.'],
  avoidWhen: [
    { when: 'It copies as one of several actions in a list. Confirm with a Toast.', use: 'Menu' },
    { when: 'It makes a second one of something, such as an invoice.', use: 'Button' },
  ],
  variants: [
    { name: 'button', use: 'The default. The word Copy, beside a field.' },
    { name: 'icon', use: 'At the end of a row or in a corner of some code.' },
  ],
  states: [
    { name: 'default', behaviour: 'A secondary Button or a plain IconButton.' },
    { name: 'copied', behaviour: 'A tick and Copied for two seconds. The width does not change.' },
    { name: 'failed', behaviour: 'Says Not copied, in the negative colour. What it copies is in view, so people can select it.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { page: 'Leave it out when there is nothing to copy.' },
    error: { state: 'failed' },
  },
  keyboard: [{ keys: ['Enter', 'Space'], does: 'Copies. Focus stays on the button.' }],
  props: [
    { name: 'value', type: 'string', required: true, note: 'Exactly what is copied.' },
    { name: 'about', type: 'string', required: true, note: 'What it is, read aloud after Copy: the invite link.' },
    { name: 'look', type: "'button' | 'icon'", default: "'button'", note: 'The word, or the icon.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", note: 'Matches what is beside it.' },
  ],
  tokens: ['border.focus', 'color.action', 'color.data1', 'color.data2', 'color.focus', 'color.ink', 'color.inkMuted', 'color.negative', 'color.onAction', 'color.soft', 'color.sunken', 'color.surface', 'motion.effect', 'motion.effectFast', 'motion.enter', 'motion.leave', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.buttonLg', 'size.controlLg', 'size.controlMd', 'size.controlSm', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.tight', 'text.button', 'text.caption', 'text.strong'],
  usage: `<Stack gap="related" direction="row">
  <Stack gap="pair" grow>
    <Input type="url" label="Invite link" value={link} onChange={() => {}} readOnly />
  </Stack>
  <CopyButton value={link} about="the invite link" size="lg" />
</Stack>`,
  examples: [
    { title: 'At the end of a row', code: `<ListRow
  title="Reference"
  detail="NSJ-2207"
  trailing={<CopyButton look="icon" value="NSJ-2207" about="the reference" />}
/>` },
  ],
  wrong: { code: `<IconButton icon="copy" label="Copy" onPress={() => navigator.clipboard.writeText(link)} />`, why: 'Nothing says that it worked, and browsers can refuse without a word.', instead: `<CopyButton look="icon" value={link} about="the invite link" />` },
  accessibility: ['Copied and Not copied are read aloud politely.', 'The label stays the same for screen readers, so the button does not seem to change name.'],
  motion: ['The icon springs into a tick and the word slides. Both go back by themselves.'],
  responsive: ['Same at every width.'],
  performance: ['Reads nothing from the clipboard, only writes to it.'],
  notesForAI: ['No Toast as well. The button already says it.', 'Show what is copied beside it, so a refusal is not a dead end.', 'React Native has no clipboard of its own. Pass a copy function to DesignSystem once, as with navigate. In Expo: copy={Clipboard.setStringAsync}.'],
};
