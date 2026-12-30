import type { Spec } from './types.ts';

export const dialog: Spec = {
  name: 'Dialog', status: 'built',
  purpose: 'Stops people to ask one question that must be answered now.',
  useWhen: ['Before something that cannot be undone: deleting, charging, writing to every customer.', 'A choice that blocks everything else, such as unsaved changes.'],
  avoidWhen: [
    { when: 'It holds a form or something to read.', use: 'Sheet' },
    { when: 'The action can be undone. Do it, and offer Undo.', use: 'Toast' },
    { when: 'It reports a problem on the page.', use: 'Alert' },
  ],
  variants: [
    { name: 'default', use: 'A question, one sentence, two buttons.' },
    { name: 'danger', use: 'The action destroys something. Its button is the danger one, and focus starts on Cancel.' },
    { name: 'with a field', use: 'One field at most, such as a name for a copy.' },
  ],
  states: [
    { name: 'open', behaviour: 'Centred over a veil. The page behind cannot be reached or scrolled.' },
    { name: 'working', behaviour: 'The action button shows it is busy and the dialog cannot be closed until it finishes.' },
    { name: 'failed', behaviour: 'Stays open and says what went wrong above the buttons.' },
    { name: 'closed', behaviour: 'Not in the page at all.' },
    { name: 'waiting', behaviour: 'A field under the sentence: Type Marlow Studio to delete it. The action is muted, and the focus starts in the field.' },
    { name: 'typing', behaviour: 'Capitals and spaces at the ends do not matter. Pasting works.' },
    { name: 'right', behaviour: 'A tick appears in the field and the action takes its colour.' },
    { name: 'pressed too early', behaviour: 'It does not pretend to be broken. It says what is still to be typed.' },
  ],
  required: {
    loading: { state: 'working' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { state: 'failed' },
  },
  keyboard: [{ keys: ['Esc'], does: 'Cancels, unless it is working.' }, { keys: ['Tab'], does: 'Moves through the field and buttons, and never leaves the dialog.' }, { keys: ['Enter'], does: 'Presses the button in focus. In the field, does the action.' }],
  props: [
    { name: 'open', type: 'boolean', required: true, note: 'Shows or hides it.' },
    { name: 'onClose', type: '() => void', required: true, note: 'Cancel, Escape, or a press on the veil.' },
    { name: 'title', type: 'string', required: true, note: 'The question, with the thing named: Delete invoice 1042?' },
    { name: 'action', type: "{ label: string; onPress: () => void; variant?: 'primary' | 'danger' }", required: true, note: 'The label repeats the verb from the title. Never OK or Yes.' },
    { name: 'detail', type: 'string', note: 'What will happen, in one sentence.' },
    { name: 'cancelLabel', type: 'string', default: "'Cancel'", note: 'Say what cancelling keeps, when Cancel is unclear: Keep editing.' },
    { name: 'loading', type: 'boolean', default: 'false', note: 'While the action runs.' },
    { name: 'error', type: 'string', note: 'Why the action failed, and what to do.' },
    { name: 'children', type: 'ReactNode', note: 'One field, if the question needs an answer in words.' },
    { name: 'typed', type: 'string', note: 'The words to type before the action can be pressed: the name of the thing. Only with a danger action.' },
  ],
  tokens: ['border.card', 'color.canvas', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.positive', 'color.sunken', 'color.surface', 'motion.effect', 'motion.enter', 'motion.enterSmall', 'motion.leave', 'motion.touch', 'radius.sheet', 'shadow.overlay', 'size.controlLg', 'size.iconMd', 'space.block', 'space.group', 'space.inset', 'space.pair', 'space.related', 'text.small'],
  usage: `<Dialog
  open={asking}
  onClose={stopAsking}
  title="Delete invoice 1042?"
  detail="Pier Studio will no longer be able to open it. This cannot be undone."
  action={{ label: 'Delete invoice', variant: 'danger', onPress: deleteInvoice }}
/>`,
  examples: [
    { title: 'Leaving with changes', code: `<Dialog
  open={leaving}
  onClose={stay}
  title="Leave without saving?"
  detail="Your changes to the delivery address will be lost."
  cancelLabel="Keep editing"
  action={{ label: 'Leave', variant: 'danger', onPress: leave }}
/>` },
    { title: 'With one field', code: `<Dialog
  open={naming}
  onClose={stopNaming}
  title="Name this copy"
  action={{ label: 'Make copy', onPress: makeCopy }}
>
  <FormField label="Name"><Input value={name} onChange={setName} /></FormField>
</Dialog>` },
    { title: 'Something that can never come back', code: `<Dialog
  open={asking}
  onClose={() => setAsking(false)}
  title="Delete Marlow Studio?"
  detail="312 orders, 48 customers and every invoice go for good. Nobody can bring them back."
  typed="Marlow Studio"
  action={{ label: 'Delete Marlow Studio', variant: 'danger', onPress: remove }}
  loading={removing}
/>` },
  ],
  wrong: { code: `<Dialog open title="Are you sure?" action={{ label: 'OK', onPress: remove }} onClose={close} />`, why: 'Sure about what? People press OK without reading, because the button does not say what it does.', instead: `<Dialog
  open={asking}
  onClose={stopAsking}
  title="Remove Theo Hallam?"
  detail="Theo loses access today."
  action={{ label: 'Remove', variant: 'danger', onPress: remove }}
/>` },
  accessibility: ['A modal dialog named by its title and described by its detail.', 'Focus starts on Cancel for danger, on the field if there is one, otherwise on the action. It cannot leave until the dialog closes.', 'Escape cancels. Focus returns to what opened it.', 'A failure is announced as soon as it appears.'],
  motion: ['The page dims and the panel drops open into place. It leaves in half the time it took to come.', 'In an iOS app it grows a little as it fades in, as iOS does.', 'With reduced motion it only fades.', 'The action fills with its colour as the last letter lands.', 'With reduced motion it changes at once.'],
  responsive: ['At most 440 wide, with 20 clear at each side on a phone.', 'On a narrow phone the buttons stack, with the action on top.', 'If the words are too long for the screen, only they scroll. The buttons stay in view.'],
  performance: ['Nothing is drawn while it is closed.'],
  notesForAI: ['Its words stay while it closes, so what it is about can be cleared at once: open={!!going} and title={`Remove ${going?.name}?`}.', 'First ask whether the action could be undone instead. That is better than any question.', 'Name the thing in the title and repeat the verb on the button.', 'Never open one that nobody asked for: no welcome, no newsletter, no rating.', 'Never open a dialog from a dialog. From a Sheet is fine.', 'Only when it cannot be undone and it is large: an account, a team, a project with work in it.', 'Never for one row. If everything asks this much, people stop reading.', 'Ask for the name of the thing, never the word DELETE. The name makes people look at what they are about to lose.', 'Say in numbers what goes.'],
};
