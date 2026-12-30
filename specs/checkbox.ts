import type { Spec } from './types.ts';

export const checkbox: Spec = {
  name: 'Checkbox', status: 'built',
  purpose: 'Agrees to one thing, or picks any number from a short list, to be saved later.',
  useWhen: ['Agreeing to something before sending a form.', 'Picking several things from a short list in a form.', 'Selecting rows to act on together.'],
  avoidWhen: [
    { when: 'It takes effect straight away.', use: 'Switch' },
    { when: 'Only one answer can be picked.', use: 'RadioGroup' },
    { when: 'It narrows a list of results.', use: 'ChipGroup' },
  ],
  variants: [
    { name: 'default', use: 'A box and its label.' },
    { name: 'with detail', use: 'A second line, for what agreeing means.' },
    { name: 'mixed', use: 'A parent whose children are partly picked. A dash instead of a check.' },
  ],
  states: [
    { name: 'off', behaviour: 'Surface fill with a control edge.' },
    { name: 'on', behaviour: 'Filled with the action colour, with a check.' },
    { name: 'mixed', behaviour: 'Filled, with a dash. Pressing it turns everything on.' },
    { name: 'focus', behaviour: 'Focus ring around the box, for keyboards only on web.' },
    { name: 'error', behaviour: 'Edge in the negative colour, with the message underneath.' },
    { name: 'disabled', behaviour: 'Sunken fill, muted label.' },
  ],
  required: {
    loading: { page: 'Turn it off with disabled until its choices are here.' },
    empty: { state: 'off' },
    error: { state: 'error' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the box.' }, { keys: ['Space'], does: 'Turns it on or off. From mixed, turns everything on.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'What is true when it is on. Never a question.' },
    { name: 'value', type: 'boolean', required: true, note: 'On or off.' },
    { name: 'onChange', type: '(value: boolean) => void', required: true, note: 'Gets the new value.' },
    { name: 'detail', type: 'string', note: 'One supporting line.' },
    { name: 'mixed', type: 'boolean', default: 'false', note: 'Some of the things it stands for are on.' },
    { name: 'error', type: 'string', note: 'Why it has to be on.' },
    { name: 'disabled', type: 'boolean', default: 'false', note: 'Needs a detail that explains it.' },
  ],
  tokens: ['border.control', 'border.focus', 'color.action', 'color.controlLine', 'color.focus', 'color.ink', 'color.inkMuted', 'color.negative', 'color.onAction', 'color.sunken', 'color.surface', 'radius.tag', 'size.iconMd', 'space.pair', 'space.related', 'space.group', 'space.tight', 'text.body', 'text.caption', 'motion.effectFast', 'motion.moveFast', 'motion.touch'],
  usage: `<Checkbox
  label="Email me a copy"
  value={copy}
  onChange={setCopy}
/>`,
  examples: [
    { title: 'Agreeing, with what it means', code: `<Checkbox
  label="I am allowed to add these people"
  detail="We will email each of them once"
  value={agreed}
  onChange={setAgreed}
  error={agreedError}
/>` },
    { title: 'Several from a short list', code: `<Stack gap="group">
  <Checkbox label="Invoices" value={invoices} onChange={setInvoices} />
  <Checkbox label="Receipts" value={receipts} onChange={setReceipts} />
</Stack>` },
  ],
  wrong: { code: `<Checkbox label="Dark mode" value={dark} onChange={applyNow} />`, why: 'It changes the screen the moment it is pressed. A box promises that nothing happens until you save.', instead: `<Checkbox label="Include archived orders in the export" value={archived} onChange={setArchived} />` },
  accessibility: ['The whole line is the target, detail included. At least 44 high on native and 24 on web.', 'Space changes it. Mixed is announced as mixed.', 'The error is tied to the box and announced politely.'],
  motion: ['The box fills and the tick draws itself.', 'With reduced motion only the colour changes.'],
  responsive: ['A long label wraps, and the box stays level with its first line.'],
  performance: ['On web it is a real checkbox, so there is no keyboard or screen reader code to load.'],
  notesForAI: ['Write the label so that on means yes. Never Do not send me emails.', 'Never turn one on in advance for consent, marketing or anything that costs money.', 'For settings that apply at once, use Switch.'],
};
