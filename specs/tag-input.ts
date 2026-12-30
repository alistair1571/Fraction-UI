import type { Spec } from './types.ts';

export const tagInput: Spec = {
  name: 'TagInput', status: 'built',
  purpose: 'Takes several short typed answers, and shows each as one that can be removed.',
  useWhen: ['Several answers in people’s own words: email addresses to invite, keywords, other names for a thing.'],
  avoidWhen: [
    { when: 'The answers come from a list.', use: 'Combobox' },
    { when: 'There are about ten or fewer known answers.', use: 'ChipGroup' },
    { when: 'There is only ever one.', use: 'Input' },
  ],
  variants: [
    { name: 'words', use: 'The default. Anything short.' },
    { name: 'email', use: 'With type email. Checks each address and splits a pasted list.' },
  ],
  states: [
    { name: 'empty', behaviour: 'Looks like Input, with a placeholder that says how to finish one: Press Enter after each.' },
    { name: 'filled', behaviour: 'Each answer is a small grey tag with a cross. The next is typed after the last.' },
    { name: 'pasted', behaviour: 'Text with commas, semicolons or new lines becomes several answers at once.' },
    { name: 'one is wrong', behaviour: 'That tag takes the negative colour and an icon. The others stay, and pressing it puts its text back to correct.' },
    { name: 'already there', behaviour: 'Not added twice. The one that exists is announced.' },
    { name: 'full', behaviour: 'At max, typing stops and the reason shows under the field.' },
    { name: 'disabled', behaviour: 'Sunken fill, muted, no crosses.' },
  ],
  required: {
    loading: { page: 'Turn it off with disabled until its choices are here.' },
    empty: { state: 'empty' },
    error: { state: 'one is wrong' },
  },
  keyboard: [{ keys: ['Enter', ','], does: 'Adds what was typed.' }, { keys: ['Backspace'], does: 'With nothing typed, picks out the last answer. Again, removes it.' }, { keys: ['Tab'], does: 'Moves through the crosses. Leaving the field adds what was typed.' }],
  props: [
    { name: 'value', type: 'string[]', required: true, note: 'The answers, in the order they were added.' },
    { name: 'onChange', type: '(value: string[]) => void', required: true, note: 'Gets the whole list.' },
    { name: 'type', type: "'text' | 'email'", default: "'text'", note: 'email sets the keyboard and checks each address.' },
    { name: 'check', type: '(text: string) => string | undefined', note: 'Says what is wrong with one answer, or nothing when it is fine.' },
    { name: 'max', type: 'number', note: 'The most that can be added. Say it in the hint too.' },
    { name: 'label', type: 'string', note: 'Only without a FormField. Read aloud, not shown.' },
    { name: 'placeholder', type: 'string', default: "'Press Enter after each'", note: 'Shown until there is one.' },
    { name: 'disabled', type: 'boolean', default: 'false', note: 'Not available now.' },
  ],
  tokens: ['border.card', 'border.control', 'border.focus', 'color.action', 'color.controlLine', 'color.focus', 'color.ink', 'color.inkMuted', 'color.negative', 'color.onAction', 'color.soft', 'color.sunken', 'color.surface', 'color.tray', 'motion.effect', 'motion.effectFast', 'motion.move', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.control', 'radius.tag', 'shadow.control', 'size.controlLg', 'size.controlMd', 'size.controlSm', 'size.iconLg', 'space.group', 'space.pair', 'space.related', 'space.tight', 'text.body', 'text.caption', 'text.strong'],
  usage: `<FormField label="Invite people" hint="Paste a list, or press Enter after each">
  <TagInput type="email" value={emails} onChange={setEmails} />
</FormField>`,
  examples: [
    { title: 'Checked, with a limit', code: `<FormField label="Keywords" hint="Up to five">
  <TagInput value={words} onChange={setWords} max={5} check={tooLong} />
</FormField>` },
  ],
  wrong: { code: `<Input placeholder="Separate emails with commas" value={emails} onChange={setEmails} />`, why: 'One wrong address spoils the whole line, and people have to find it themselves.', instead: `<FormField label="Invite people">
  <TagInput type="email" value={emails} onChange={setEmails} />
</FormField>` },
  accessibility: ['The answers are a list with a count, tied to the field.', 'Each addition and removal is announced.', 'Backspace in an empty field moves to the last answer first and removes it on the second press.', 'Each cross is named for what it removes.'],
  motion: ['A tag pops in, shrinks away when removed, and the rest close up. The field grows with its lines.', 'Adding one that is there already shakes the one that is there.'],
  responsive: ['Grows by whole lines. Above five lines it scrolls.', 'A long answer is cut in the middle, so the end of an email address still shows.', 'On phones the return key says Next, and a comma works as well.'],
  performance: ['Made for up to about 100 answers. For more, let people upload a file.'],
  notesForAI: ['Text left unfinished is added when people leave the field, so nothing typed is lost.', 'Never clear the good answers because one is wrong.', 'If you know the possible answers, this is the wrong one: use Combobox.'],
};
