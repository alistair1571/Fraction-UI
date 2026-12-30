import type { Spec } from './types.ts';

export const splitButton: Spec = {
  name: 'SplitButton', status: 'built',
  purpose: 'Does the usual thing in one press, with its variations one press further.',
  useWhen: ['One version of an action is right most of the time: Send, or send later.'],
  avoidWhen: [
    { when: 'No version is the usual one.', use: 'Menu' },
    { when: 'The other actions are different, not variations.', use: 'Menu' },
    { when: 'It is on a phone, where Menu beside a Button is easier to press.', use: 'Button' },
  ],
  variants: [
    { name: 'primary', use: 'The main action on the screen.' },
    { name: 'secondary', use: 'In a toolbar.' },
  ],
  states: [
    { name: 'default', behaviour: 'One shape in two parts: the words, then a chevron.' },
    { name: 'open', behaviour: 'The list opens under the chevron and lines up with its end.' },
    { name: 'loading', behaviour: 'The words give way to a spinner. The chevron cannot be pressed.' },
    { name: 'disabled', behaviour: 'Both parts together.' },
  ],
  required: {
    loading: { state: 'loading' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { page: 'Say what went wrong beside it. It only goes back to how it was.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the words, then to the chevron.' }, { keys: ['Enter', 'Space'], does: 'Does the usual action, or opens the list from the chevron.' }, { keys: ['↑', '↓'], does: 'Opens the list from the chevron, and moves through it.' }, { keys: ['Esc'], does: 'Closes the list and goes back to the chevron.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'The usual action.' },
    { name: 'onPress', type: '() => void', required: true, note: 'Does it.' },
    { name: 'items', type: "{ label: string; onPress: () => void; detail?: string; disabled?: boolean }[]", required: true, note: 'One to five variations. Do not repeat the usual one.' },
    { name: 'moreLabel', type: 'string', required: true, note: 'Names the chevron, read aloud: More ways to send.' },
    { name: 'variant', type: "'primary' | 'secondary'", default: "'primary'", note: 'How much it asks for.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", note: 'As in Button.' },
    { name: 'loading', type: 'boolean', default: 'false', note: 'Work in progress, whichever was chosen.' },
    { name: 'disabled', type: 'boolean', default: 'false', note: 'Not available now.' },
  ],
  tokens: ['border.card', 'border.divider', 'border.focus', 'color.action', 'color.canvas', 'color.data1', 'color.data2', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.onAction', 'color.soft', 'color.sunken', 'color.surface', 'motion.effect', 'motion.effectFast', 'motion.enter', 'motion.enterSmall', 'motion.leave', 'motion.leaveSmall', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.buttonLg', 'radius.card', 'radius.control', 'radius.sheet', 'radius.tag', 'shadow.overlay', 'size.controlLg', 'size.controlMd', 'size.controlSm', 'size.iconMd', 'size.row', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.section', 'space.tight', 'text.body', 'text.button', 'text.caption', 'text.heading', 'text.strong'],
  usage: `<SplitButton
  label="Send invoice"
  onPress={send}
  moreLabel="More ways to send"
  items={[
    { label: 'Send tomorrow at 09:00', onPress: sendTomorrow },
    { label: 'Send a test to me', onPress: sendTest },
  ]}
/>`,
  examples: [
    { title: 'In a toolbar', code: `<SplitButton
  label="Export PDF"
  variant="secondary"
  size="sm"
  onPress={exportPdf}
  moreLabel="Other formats"
  items={formats}
/>` },
  ],
  wrong: { code: `<SplitButton label="Save" items={[{ label: 'Delete' }]} />`, why: 'Delete is not a way of saving, and now it sits one slip away from Save.', instead: `<Stack gap="related" direction="row">
  <Button label="Save" onPress={save} />
  <Menu label="More" items={[{ label: 'Delete', tone: 'negative', onPress: askToDelete }]} />
</Stack>` },
  accessibility: ['Two buttons in a named group, each with its own words.', 'The list works as in Menu: arrows, Enter and Escape.', 'The chevron is at least 24 wide on web and 44 on native.'],
  motion: ['The list unrolls from the button, as in Menu, and the chevron turns.'],
  responsive: ['On phones the list opens from the bottom of the screen, as in Menu.'],
  performance: ['The list is drawn only while it is open.'],
  notesForAI: ['Choosing from the list does it at once. It does not change what the button says.', 'Nothing that destroys goes in the list.', 'One on a screen at most.'],
};
