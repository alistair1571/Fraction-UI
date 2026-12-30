import type { Spec } from './types.ts';

export const feedbackButton: Spec = {
  name: 'FeedbackButton', status: 'built',
  purpose: 'A button that opens, where it stands, into one question with room for a few words.',
  useWhen: ['Asking whether a page, an answer or a new feature was any use.', 'A quiet place to report a problem, at the end of a page.'],
  avoidWhen: [
    { when: 'You need a name, an address or more than one answer.', use: 'ContactForm' },
    { when: 'You want a score out of five.', use: 'Rating' },
    { when: 'It is a reaction to something a person wrote.', use: 'Reactions' },
    { when: 'It has fields that change a record.', use: 'Sheet' },
  ],
  variants: [
    { name: 'words', use: 'The default. A question and a field.' },
    { name: 'with choices', use: 'Two to four short answers first. The field opens after one is chosen, and can be left empty.' },
  ],
  states: [
    { name: 'closed', behaviour: 'A secondary button with a few words: Give feedback.' },
    { name: 'open', behaviour: 'The button has grown into a small panel in the same place. Its words are now the title, and the field has focus.' },
    { name: 'sending', behaviour: 'Send shows that it is working. The words stay where they are.' },
    { name: 'sent', behaviour: 'The panel closes to one line, with a tick and your thanks. After four seconds it is a button again.' },
    { name: 'failed', behaviour: 'It says so above Send. Nothing that was typed is lost.' },
    { name: 'closed early', behaviour: 'Escape and Close shrink it back to the button. The words are kept until the page is left.' },
  ],
  required: {
    loading: { state: 'sending' },
    empty: { state: 'closed' },
    error: { state: 'failed' },
  },
  keyboard: [{ keys: ['Enter', 'Space'], does: 'Opens it, on the first answer or the field.' }, { keys: ['⌘', 'Enter'], does: 'Sends it. Control and Enter elsewhere.' }, { keys: ['Esc'], does: 'Closes it and keeps the words.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'The words on the button, and then the title: Give feedback.' },
    { name: 'question', type: 'string', required: true, note: 'What you want to know: What were you looking for?' },
    { name: 'onSend', type: '(feedback: { answer?: string; text: string }) => Promise<boolean>', required: true, note: 'Sends it. Return true only when it arrived.' },
    { name: 'answers', type: '{ value: string; label: string }[]', note: 'Two to four short answers to choose from first.' },
    { name: 'thanks', type: 'string', default: "'Thank you'", note: 'What it says once it is sent. Say what happens next if something does.' },
    { name: 'opens', type: "'up' | 'down'", default: "'down'", note: 'Which way it grows. up for a button at the foot of a window.' },
  ],
  tokens: ['border.card', 'border.focus', 'color.action', 'color.focus', 'color.ink', 'color.line', 'color.negative', 'color.onAction', 'color.positive', 'color.sunken', 'color.surface', 'motion.effect', 'motion.effectFast', 'motion.enter', 'motion.leave', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.card', 'shadow.overlay', 'size.controlMd', 'size.controlSm', 'size.iconMd', 'space.group', 'space.pair', 'space.related', 'space.tight', 'text.button', 'text.small', 'text.strong'],
  usage: `<FeedbackButton
  label="Give feedback"
  question="What were you looking for?"
  onSend={sendFeedback}
/>`,
  examples: [
    { title: 'With answers to choose from', code: `<FeedbackButton
  label="Was this any use?"
  question="What would have helped?"
  answers={[
    { value: 'yes', label: 'Yes' },
    { value: 'partly', label: 'Partly' },
    { value: 'no', label: 'No' },
  ]}
  thanks="Thank you. We read every one on Fridays"
  onSend={sendFeedback}
/>` },
  ],
  wrong: { code: `useEffect(() => { setTimeout(openFeedback, 5000); }, []);`, why: 'It opens over what people came to do, before they have an opinion.', instead: `<FeedbackButton label="Give feedback" question="What were you looking for?" onSend={sendFeedback} />` },
  accessibility: ['The button says whether it is open. Focus moves to the first answer or the field, and back to the button when it closes.', 'The panel is a named group, not a dialog, so the page can still be used.', 'That it was sent, or failed, is announced.', 'Command or Control with Enter sends it.'],
  motion: ['The edge of the button grows into the edge of the panel, from the corner it stands in. The words move to become the title.', 'What is inside fades in once there is room for it. Closing is faster.', 'Sent, the panel shrinks to its line of thanks and the tick draws itself.', 'With reduced motion each one fades into the next at full size.'],
  responsive: ['320 wide, or the width of its container on a phone.', 'It lies over what is beside it, so nothing on the page moves.', 'In an app it stays above the keyboard.'],
  performance: ['The panel is made when it first opens.'],
  notesForAI: ['One on a page, at the end of what it asks about.', 'Never open it by itself, and never ask again after somebody has answered.', 'Do not ask for a name or an email here. If you want to reply, use a ContactForm.', 'Say where the words go if people may expect an answer.'],
};
