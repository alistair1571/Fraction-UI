import type { Spec } from './types.ts';

export const stepper: Spec = {
  name: 'Stepper', status: 'built',
  purpose: 'Shows where someone is in a task with several steps, and lets them go back.',
  useWhen: ['Three to six steps in a set order: details, delivery, payment.', 'Something that moves through stages, such as an order on its way.'],
  avoidWhen: [
    { when: 'The parts can be done in any order.', use: 'OnboardingChecklist' },
    { when: 'The parts can be read in any order.', use: 'Tabs' },
    { when: 'It is one thing that takes time.', use: 'Progress' },
    { when: 'It changes an amount with plus and minus.', use: 'NumberField' },
  ],
  variants: [
    { name: 'across', use: 'The default. Above a form.' },
    { name: 'down', use: 'Beside the form, or for stages with a time against each.' },
  ],
  states: [
    { name: 'to come', behaviour: 'An outlined circle with its number, and a muted name.' },
    { name: 'current', behaviour: 'The circle fills with the action colour. The name is strong.' },
    { name: 'done', behaviour: 'A tick in place of the number. The line after it is filled. It can be pressed to go back.' },
    { name: 'needs fixing', behaviour: 'With problem. The circle takes the negative colour and an icon, and the problem is in words under the name.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { state: 'needs fixing' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves through the steps that are done.' }, { keys: ['Enter'], does: 'Goes back to that step.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'The task. Read aloud, not shown: Book a visit.' },
    { name: 'steps', type: '{ label: string; detail?: string; problem?: string }[]', required: true, note: 'One or two words each. detail is a time or a choice already made.' },
    { name: 'current', type: 'number', required: true, note: 'The first is 0. One more than the last means that all are done.' },
    { name: 'onStep', type: '(step: number) => void', note: 'Lets people press a step they have done. Leave out if there is no going back.' },
    { name: 'direction', type: "'across' | 'down'", default: "'across'", note: 'Down beside a form, or with details.' },
  ],
  tokens: ['border.control', 'border.focus', 'color.action', 'color.controlLine', 'color.focus', 'color.ink', 'color.inkMuted', 'color.negative', 'color.onAction', 'color.surface', 'size.iconLg', 'size.iconSm', 'space.group', 'space.pair', 'space.related', 'space.tight', 'text.caption', 'text.strong', 'motion.effect', 'motion.effectFast', 'motion.enterSmall', 'motion.moveFast', 'motion.touch'],
  usage: `<Stepper
  label="Book a visit"
  current={step}
  onStep={setStep}
  steps={[
    { label: 'Your home' },
    { label: 'Day and time' },
    { label: 'Your details' },
    { label: 'Check and book' },
  ]}
/>`,
  examples: [
    { title: 'Stages with times', code: `<Stepper
  label="Order 2207"
  direction="down"
  current={2}
  steps={[
    { label: 'Packed', detail: 'Monday, 16:10' },
    { label: 'Collected', detail: 'Tuesday, 08:45' },
    { label: 'On its way', detail: 'Arrives Wednesday' },
    { label: 'Delivered' },
  ]}
/>` },
  ],
  wrong: { code: `<Stepper label="Sign up" current={0} steps={[{ label: 'Email' }, { label: 'Password' }]} />`, why: 'Two fields spread over two steps. The steps are longer than the form.', instead: `<SignInForm mode="up" title="Create your account" onEmail={sendCode} onCode={checkCode} />` },
  accessibility: ['An ordered list with a name. The current step is marked.', 'Each is read with its place and state: Step 2 of 4, Day and time, current.', 'On a change, the new step is announced. Move focus to its heading yourself.', 'A tick, a fill and the words tell the states apart, so it never relies on colour.'],
  motion: ['The line fills towards the next step, then its circle fills. The number turns into a tick that draws itself.', 'On going back it runs the other way.', 'A step with a problem shakes once.'],
  responsive: ['On a phone, across becomes one line: Step 2 of 4, the name of the step, and a bar in four parts that fills.', 'Down stays as it is at every width.'],
  performance: ['Nothing to load.'],
  notesForAI: ['Name each step by what people give or decide, not Step 1.', 'Keep every answer when people go back.', 'Do not let them press a step that is still to come.', 'Under about eight fields, one page is quicker than steps.'],
};
