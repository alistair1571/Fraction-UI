import type { Spec } from './types.ts';

export const formField: Spec = {
  name: 'FormField', status: 'built',
  purpose: 'Gives a control its label, hint and error, and connects them for screen readers.',
  useWhen: ['Around every Input, Select and DatePicker in a form.'],
  avoidWhen: [
    { when: 'The control has its own label, such as a setting in a list.', use: 'ListRow' },
    { when: 'It is a search box with an obvious purpose. Give the Input a label instead.', use: 'Input' },
    { when: 'The message is about the whole form.', use: 'Alert' },
  ],
  variants: [
    { name: 'required', use: 'The default. Not marked.' },
    { name: 'optional', use: 'Adds the word optional after the label.' },
  ],
  states: [
    { name: 'default', behaviour: 'Label above, hint below the label, control last.' },
    { name: 'error', behaviour: 'Message under the control with an icon. The control’s edge changes. The hint stays.' },
    { name: 'disabled', behaviour: 'Set on the control. The label stays readable.' },
  ],
  required: {
    loading: { page: 'The control inside shows it.' },
    empty: { never: 'The control inside shows it.' },
    error: { state: 'error' },
  },
  keyboard: 'It has none of its own. Tab goes to the control inside.',
  props: [
    { name: 'label', type: 'string', required: true, note: 'What to enter. A noun, not an instruction.' },
    { name: 'children', type: 'ReactElement', required: true, note: 'Exactly one control.' },
    { name: 'hint', type: 'string', note: 'What people need to know before they type.' },
    { name: 'error', type: 'string', note: 'What is wrong and how to fix it. Setting it shows the error state.' },
    { name: 'optional', type: 'boolean', default: 'false', note: 'Marks the field as optional.' },
  ],
  tokens: ['color.ink', 'color.inkMuted', 'color.negative', 'space.pair', 'space.tight', 'text.caption', 'text.strong'],
  usage: `<FormField label="Work email" hint="We send receipts here" error={emailError}>
  <Input type="email" value={email} onChange={setEmail} />
</FormField>`,
  examples: [
    { title: 'Optional', code: `<FormField label="Company" optional>
  <Input value={company} onChange={setCompany} />
</FormField>` },
    { title: 'An error that helps', code: `<FormField label="Postcode" error="Enter a full UK postcode, such as DE1 2AB">
  <Input type="postcode" value={postcode} onChange={setPostcode} />
</FormField>` },
  ],
  wrong: { code: `<Input placeholder="Email address" value={email} onChange={setEmail} />`, why: 'The placeholder is doing the label’s job. It disappears as soon as someone types.', instead: `<FormField label="Email address">
  <Input type="email" value={email} onChange={setEmail} />
</FormField>` },
  accessibility: ['The label, hint and error are tied to the control without passing ids.', 'A new error is announced politely. When a form fails, move focus to the first field with an error yourself: the field cannot know that the form was sent.', 'Pressing the label focuses the control on web.'],
  motion: ['The error opens under the control and pushes what is below down smoothly. The control itself never moves.'],
  responsive: ['The label is always above the control, at every width.', 'Fields fill their container. Place short ones side by side with Stack rowFrom.'],
  performance: ['Holds no value, so typing renders only the control.'],
  notesForAI: ['Show errors when someone leaves a field they have filled in, or saves. Never while they are typing, and never for leaving it empty. Clear each one as they fix it.', 'Mark what is optional, not what is required. Better, remove optional fields.', 'Write errors as instructions. Never just Invalid or Required.'],
};
