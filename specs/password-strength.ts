import type { Spec } from './types.ts';

export const passwordStrength: Spec = {
  name: 'PasswordStrength', status: 'built',
  purpose: 'Says what a new password still needs, as it is typed.',
  useWhen: ['Under the field where someone makes a new password.'],
  avoidWhen: [
    { when: 'They are signing in with a password they have.', use: 'Input' },
    { when: 'Signing in with an emailed code would do. Then no password is needed.', use: 'SignInForm' },
    { when: 'It checks something that is not a password.', use: 'FormField' },
  ],
  variants: [
    { name: 'length', use: 'The default. One rule: at least 12 characters.' },
    { name: 'with rules', use: 'With rules, when the service truly needs more.' },
  ],
  states: [
    { name: 'empty', behaviour: 'Each need, with an empty circle, so people know before they type.' },
    { name: 'typing', behaviour: 'A need that is met gets a tick in the positive colour. The rest stay quiet, not red.' },
    { name: 'known to be stolen', behaviour: 'With onCheck, says that this password has been in a leak and to choose another.' },
    { name: 'all met', behaviour: 'Every line has its tick. No score and no praise.' },
    { name: 'left unfinished', behaviour: 'The FormField shows what is missing, as for any other field.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { state: 'empty' },
    error: { state: 'left unfinished' },
  },
  keyboard: 'It has none of its own. Tab goes to the field, then to Show.',
  props: [
    { name: 'value', type: 'string', required: true, note: 'The password as it is typed. Never kept or sent by this component.' },
    { name: 'min', type: 'number', default: '12', note: 'The fewest characters.' },
    { name: 'rules', type: '{ label: string; met: (value: string) => boolean }[]', note: 'Only what the service insists on. Three at most.' },
    { name: 'onCheck', type: '(value: string) => Promise<boolean>', note: 'True when the password is in a known leak. Called after a pause, once the rest is met.' },
  ],
  tokens: ['border.control', 'color.ink', 'color.inkMuted', 'color.negative', 'color.positive', 'size.iconSm', 'space.related', 'space.tight', 'text.caption', 'motion.effect', 'motion.enterSmall', 'motion.moveFast', 'motion.touch'],
  usage: `<Stack gap="related">
  <FormField label="New password" error={passwordError}>
    <Input type="password" value={password} onChange={setPassword} />
  </FormField>
  <PasswordStrength value={password} />
</Stack>`,
  examples: [
    { title: 'Checked against known leaks', code: `<PasswordStrength value={password} onCheck={isLeaked} />` },
  ],
  wrong: { code: `<Progress label="Password strength" value={60} />`, why: 'A bar that says medium does not say what to do. P@ssw0rd1 fills most of them and is one of the first that a thief tries.', instead: `<PasswordStrength value={password} />` },
  accessibility: ['A list tied to the password field, so it is read when people arrive there.', 'A need that is met is announced after a pause, not at every key.', 'Met and not met differ by icon and by words that are read aloud, never by colour alone.'],
  motion: ['Each need ticks itself off as it is met. Needs that were met from the start do not perform.'],
  responsive: ['One need on each line, at every width.'],
  performance: ['Rules run as people type, so keep them quick. onCheck waits for a pause.'],
  notesForAI: ['Long beats complicated. Do not add rules for capitals, numbers and symbols unless the person building the service says it must.', 'For onCheck, never send the password itself. Known services take the first five letters of its hash.', 'Never stop people pasting: it stops password managers.'],
};
