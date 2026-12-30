import type { Spec } from './types.ts';

export const inlineEdit: Spec = {
  name: 'InlineEdit', status: 'built',
  purpose: 'Turns a piece of text into a field where it stands, and saves it by itself.',
  useWhen: ['One short piece of text that people change now and then: the name of a project, a title, a note.'],
  avoidWhen: [
    { when: 'Several things are changed together.', use: 'Sheet' },
    { when: 'The change matters and should be confirmed, such as an email address or a price.', use: 'Dialog' },
    { when: 'The page is a form anyway.', use: 'FormField' },
  ],
  variants: [
    { name: 'body', use: 'The default. A line of text, or several with lines.' },
    { name: 'heading', use: 'The name of a card or section.' },
    { name: 'title', use: 'The name of the page, in the title style.' },
  ],
  states: [
    { name: 'resting', behaviour: 'Looks like the text it is, with a small muted pencil after it.' },
    { name: 'hover', behaviour: 'Web only. A sunken shape behind it. The text does not move.' },
    { name: 'editing', behaviour: 'The same text in the same place, with a control edge and all of it selected. Save and Cancel sit under it.' },
    { name: 'saving', behaviour: 'The new text shows at once, muted.' },
    { name: 'failed', behaviour: 'Stays open with what was typed, and says why under it.' },
    { name: 'empty', behaviour: 'The placeholder in muted text, such as Add a note.' },
    { name: 'resting, with takes', behaviour: 'The answer as plain text. A small arrow or calendar after it in place of the pencil.' },
    { name: 'choosing', behaviour: 'The list or the calendar opens over the words. One press picks and saves. No Save button.' },
    { name: 'saving, with takes', behaviour: 'The new answer shows at once, muted for as long as it takes.' },
    { name: 'refused', behaviour: 'The old answer comes back, and why is under it until something else is done.' },
    { name: 'saved', behaviour: 'A tick takes the place of the arrow for a moment.' },
  ],
  required: {
    loading: { state: 'saving' },
    empty: { state: 'empty' },
    error: { state: 'failed' },
  },
  keyboard: [{ keys: ['Enter'], does: 'Starts editing, and saves. With lines, starts a new line.' }, { keys: ['⌘', 'Enter'], does: 'Saves, with lines.' }, { keys: ['Esc'], does: 'Puts back what was there.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'What it is: Project name. Read aloud, not shown.' },
    { name: 'value', type: 'string', required: true, note: 'The saved text.' },
    { name: 'onSave', type: '(value: string) => Promise<true | string>', required: true, note: 'Save it. Return true when it worked, or what went wrong in words.' },
    { name: 'kind', type: "'title' | 'heading' | 'body'", default: "'body'", note: 'The style of the text, the same as Text would have.' },
    { name: 'placeholder', type: 'string', note: 'Shown when empty. Without it, it cannot be left empty.' },
    { name: 'lines', type: 'number', note: 'Makes it several lines. Enter then starts a new one.' },
    { name: 'disabled', type: 'boolean', default: 'false', note: 'Plain text with no pencil, for people who may not change it.' },
    { name: 'takes', type: "'text' | 'choice' | 'date'", default: "'text'", note: 'What kind of answer it is.' },
    { name: 'options', type: '{ value: string; label: string; detail?: string }[]', note: 'The answers, with takes choice.' },
    { name: 'show', type: '(value: string) => string', note: 'How a date is written when it is not being changed: 4 March.' },
  ],
  tokens: ['border.control', 'border.focus', 'color.controlLine', 'color.focus', 'color.ink', 'color.inkMuted', 'color.negative', 'color.positive', 'color.sunken', 'color.surface', 'motion.effect', 'motion.effectFast', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.control', 'size.controlLg', 'size.controlMd', 'size.iconSm', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.tight', 'text.body', 'text.caption', 'text.heading', 'text.title'],
  usage: `<InlineEdit kind="title" label="Project name" value={project.name} onSave={rename} />`,
  examples: [
    { title: 'A note that may be empty', code: `<Card title="Notes">
  <InlineEdit
    label="Notes"
    lines={3}
    placeholder="Add a note"
    value={notes}
    onSave={saveNotes}
  />
</Card>` },
    { title: 'A choice, where it stands', code: `<InlineEdit
  label="State"
  value={state}
  takes="choice"
  options={[{ value: 'making', label: 'Making' }, { value: 'ready', label: 'Ready to deliver' }]}
  onSave={saveState}
/>` },
  ],
  wrong: { code: `<InlineEdit label="Email" value={email} onSave={saveEmail} />
<InlineEdit label="Phone" value={phone} onSave={savePhone} />
<InlineEdit label="Address" value={address} onSave={saveAddress} />`, why: 'A form with the fields hidden. People open, change and save each line one at a time.', instead: `<FormField label="Phone">
  <Input type="phone" value={phone} onChange={setPhone} />
</FormField>` },
  accessibility: ['At rest it is a button: Edit project name, Mill Lane kitchen. A title stays a heading as well.', 'Enter saves and Escape cancels. With lines, Command or Control and Enter saves.', 'Focus goes into the field, and back to the text afterwards.', 'Saved and failed are announced.'],
  motion: ['The edge closes in around the text, which stays exactly where it was. Save and Cancel open under it.', 'The pencil tilts under the pointer.', 'The old answer rolls out and the new one in. If it is refused it rolls back the other way.', 'With reduced motion they fade across.'],
  responsive: ['The pencil always shows, because a phone has no hover.', 'On phones, pressing outside saves, as Done on the keyboard does.'],
  performance: ['The field is drawn only while editing.'],
  notesForAI: ['Leaving the field saves, unless the text is empty and may not be. Escape or Cancel puts it back.', 'At most one or two on a page. More means a form.', 'Return words from onSave when it fails, so people see why and what was typed is kept.', 'Good inside a Details List, where most answers are only read.', 'More than three that people change at once is a form.', 'Up to about ten options. More needs a Combobox.', 'onSave returns the reason when it is refused, in words.'],
};
