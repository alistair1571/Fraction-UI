import type { Spec } from './types.ts';

export const toast: Spec = {
  name: 'Toast', status: 'built', hook: 'useToast',
  purpose: 'Confirms something small that just worked, and offers to undo it.',
  useWhen: ['The result cannot be seen on screen: Link copied.', 'Something was removed and can be brought back.'],
  avoidWhen: [
    { when: 'It failed, or people must act on it.', use: 'Alert' },
    { when: 'It must be answered.', use: 'Dialog' },
    { when: 'The change can already be seen. Then say nothing.', use: 'Text' },
  ],
  variants: [
    { name: 'default', use: 'A few words.' },
    { name: 'with undo', use: 'One action. It stays longer.' },
    { name: 'the same again', use: 'With several. 3 invoices archived, and one Undo brings all of them back.' },
  ],
  states: [
    { name: 'shown', behaviour: 'At the bottom of the window, above any tab bar. Ink fill with canvas text, so it stands off the page.' },
    { name: 'waiting', behaviour: 'Stays while the pointer or focus is on one, and while the window is in the background.' },
    { name: 'replaced', behaviour: 'One with nothing to undo gives its place to the next.' },
    { name: 'another behind it', behaviour: 'One that can be undone steps behind the next and shows its edge. Three at most, and then the oldest leaves.' },
    { name: 'opened', behaviour: 'Pointing, focus or a press spreads them out. No time runs while they are open.' },
    { name: 'taken away', behaviour: 'Calling toast returns a function that closes it early. Undo stops working at once.' },
  ],
  required: {
    loading: { page: 'Wait until it is done. Then say so.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { page: 'Use an Alert or the place it happened. A Toast goes away.' },
  },
  keyboard: [{ keys: ['F6'], does: 'Moves to the toast.' }, { keys: ['Enter'], does: 'Presses its action, then goes back to where you were.' }, { keys: ['Esc'], does: 'Closes it, when it has focus.' }],
  props: [
    { name: 'message', type: 'string', required: true, note: 'What happened, in a few words: Invoice archived.' },
    { name: 'action', type: '{ label: string; onPress: () => void }', note: 'Nearly always Undo.' },
    { name: 'several', type: '(count: number) => string', note: 'The words when it happens again while the last is there: 3 invoices archived. One Undo then brings all of them back.' },
  ],
  tokens: ['border.control', 'border.focus', 'color.canvas', 'color.focus', 'color.ink', 'motion.effect', 'motion.effectFast', 'motion.enter', 'motion.leave', 'motion.move', 'motion.moveFast', 'radius.control', 'shadow.overlay', 'space.block', 'space.group', 'space.inset', 'space.related', 'text.section', 'text.strong'],
  usage: `const toast = useToast();

const archive = () => {
  archiveInvoice(id);
  toast({ message: 'Invoice archived', action: { label: 'Undo', onPress: restore } });
};`,
  examples: [
    { title: 'Something people cannot see', code: `const toast = useToast();

<Button
  label="Copy link"
  variant="secondary"
  onPress={() => { copyLink(); toast({ message: 'Link copied' }); }}
/>` },
    { title: 'Something done many times in a row', code: `const toast = useToast();

<Button
  label="Archive"
  variant="secondary"
  onPress={() => {
    archiveInvoice(id);
    toast({
      message: 'Invoice archived',
      several: (count) => count + ' invoices archived',
      action: { label: 'Undo', onPress: () => restore(id) },
    });
  }}
/>` },
  ],
  wrong: { code: `toast({ message: 'Payment failed' });`, why: 'It is gone in five seconds, along with the only sign that the payment did not work.', instead: `const toast = useToast();

toast({ message: 'Receipt sent to ada@marlow.example' });` },
  accessibility: ['Announced politely, without moving focus.', 'Ten seconds with an action, five without. It never leaves while someone is on it.', 'F6 moves to it on web, and Escape closes it.', 'The action must also be possible somewhere else, for people who miss it.'],
  motion: ['Opens upwards from the bottom of the screen and slows into place, with no bounce. It leaves in half the time.', 'A new one rises in front, and the last steps back and gets a little smaller.', 'They spread upwards one after another, and fold back in half the time.', 'With reduced motion it only fades.'],
  responsive: ['Centred at the bottom, as wide as its words up to 440. On a phone it leaves 20 at each side.', 'Stays clear of the home bar and the keyboard.', 'On a phone each can be pushed away to the side.'],
  performance: ['DesignSystem holds the only one. Nothing to add to a page.'],
  notesForAI: ['Nothing to turn on for a pile. Pass several for anything people do many times in a row.', 'If a page often shows three, it is saying too much. Remove some.', 'It is a function, not an element: call useToast, then toast.', 'Never use it for a failure.', 'No Success! and no exclamation marks. Say what happened to what.', 'If people can see the change, leave it out.', 'Undo goes after ten seconds, so give another way back too: an Archived list, or adding it again.', 'toast returns a function. Keep it, and call it when Undo no longer applies: const dismiss = toast({ … }).', 'If the undo itself fails, put an Alert on the page.'],
};
