import type { Spec } from './types.ts';

export const button: Spec = {
  name: 'Button', status: 'built',
  purpose: 'Does one thing when pressed, and says what in words.',
  useWhen: ['Saving, sending, starting, confirming or cancelling.', 'A small text action such as Retry or Skip, with variant="quiet".', 'The main way forward, even when that opens another screen.'],
  avoidWhen: [
    { when: 'It takes people somewhere from inside a sentence.', use: 'Link' },
    { when: 'Space allows only an icon.', use: 'IconButton' },
    { when: 'It switches a setting on or off.', use: 'Switch' },
    { when: 'There are more than three actions together.', use: 'Menu' },
  ],
  variants: [
    { name: 'primary', use: 'The main action. One in sight at a time.' },
    { name: 'secondary', use: 'Alternatives beside the main action.' },
    { name: 'quiet', use: 'Text only. Minor actions that should not compete.' },
    { name: 'danger', use: 'Deletes or cannot be undone. Never the default action.' },
  ],
  states: [
    { name: 'default', behaviour: 'Filled, except quiet.' },
    { name: 'hover', behaviour: 'Web only. A slight change of fill.' },
    { name: 'pressed', behaviour: 'Shrinks to 97% and fades slightly.' },
    { name: 'focus', behaviour: 'Focus ring outside the edge, for keyboards only. Native uses the system’s own.' },
    { name: 'loading', behaviour: 'Keeps its width, shows progress in place of the icon, ignores presses.' },
    { name: 'disabled', behaviour: 'Muted and not pressable. The reason is shown nearby.' },
    { name: 'done', behaviour: 'With doneLabel, a tick and those words for two seconds after it worked. If it did not, straight back to the usual words, and the page says what went wrong.' },
    { name: 'celebrates', behaviour: 'With celebrate, as the tick draws, sixteen short lines and dots leave the edge of the button and are gone in under a second. None of them if it did not work.' },
    { name: 'label changes', behaviour: 'The old words leave upwards and the new ones follow them in, and the edge moves to the new width. Going back runs the other way.' },
    { name: 'asks', behaviour: 'With confirm ask, or from a keyboard with any of them: it opens sideways into the question, the answer and Cancel. Cancel, Escape, a press elsewhere or eight seconds of nothing close it. In a narrow row the question takes the whole row.' },
    { name: 'holding', behaviour: 'With confirm hold the colour fills from the left for one second. Full, it goes ahead. Let go early, it runs back and says Keep holding for two seconds.' },
    { name: 'sliding', behaviour: 'With confirm slide a knob is drawn to the far end. Let go before that, it springs back.' },
  ],
  required: {
    loading: { state: 'loading' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { page: 'Say what went wrong beside it. It only goes back to how it was.' },
  },
  keyboard: [
    { keys: ['Enter', 'Space'], does: 'Presses the button.' },
    { keys: ['Enter'], does: 'Follows the link, when href is set.' },
    { keys: ['Tab'], does: 'Moves focus to the button, including while it is loading.' },
    { keys: ['Enter', 'Space'], does: 'With confirm, opens the question, on Cancel. Nobody has to hold or slide.' },
    { keys: ['Esc'], does: 'Closes the question and goes back to the button.' },
  ],
  props: [
    { name: 'label', type: 'string', required: true, note: 'A verb and, if needed, its object: Save changes.' },
    { name: 'about', type: 'string', note: 'What it acts on, when several buttons share a label. Read aloud after the label, not shown.' },
    { name: 'onPress', type: '() => void | Promise<boolean | void>', note: 'What it does. Return a promise and the Button shows by itself that it is busy.' },
    { name: 'href', type: 'string', note: 'Where it goes. Use this or onPress, never both.' },
    { name: 'submit', type: 'boolean', default: 'false', note: 'Web: submits the form around it. Native has no forms, so also pass onPress there.' },
    { name: 'variant', type: "'primary' | 'secondary' | 'quiet' | 'danger'", default: "'primary'", note: 'How much it asks for.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", note: 'lg for the main action on a phone. sm still has a full touch target.' },
    { name: 'icon', type: 'IconName', note: 'Before the label, only if it speeds recognition.' },
    { name: 'loading', type: 'boolean', default: 'false', note: 'Work in progress. Not needed when onPress returns a promise.' },
    { name: 'doneLabel', type: 'string', note: 'What it says for two seconds after it worked: Saved. Only a promise that ends in true counts.' },
    { name: 'celebrate', type: 'boolean', default: 'false', note: 'With doneLabel. A few small marks fly out as the tick draws.' },
    { name: 'disabled', type: 'boolean', default: 'false', note: 'Prefer leaving it on and explaining the problem when pressed.' },
    { name: 'fullWidth', type: 'boolean', default: 'false', note: 'Fills its container.' },
    { name: 'confirm', type: "'ask' | 'hold' | 'slide'", note: 'What it takes to go ahead. ask turns the button into its own question. hold is pressed for a second. slide is drawn across, for a phone.' },
    { name: 'question', type: 'string', note: 'The question it turns into: Remove Ada? Needed with confirm.' },
  ],
  tokens: ['border.focus', 'color.action', 'color.data1', 'color.data2', 'color.focus', 'color.ink', 'color.inkMuted', 'color.negative', 'color.onAction', 'color.soft', 'color.sunken', 'color.surface', 'motion.effect', 'motion.effectFast', 'motion.enter', 'motion.leave', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.buttonLg', 'size.controlLg', 'size.controlMd', 'size.controlSm', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.tight', 'text.button', 'text.strong'],
  usage: `<Button label="Save changes" onPress={save} loading={saving} />`,
  examples: [
    { title: 'Main action and a way out', code: `<Stack gap="related" direction="row" wrap>
  <Button label="Send invite" onPress={send} />
  <Button label="Cancel" variant="secondary" onPress={close} />
</Stack>` },
    { title: 'Saying that it worked', code: `<Button label="Save changes" doneLabel="Saved" onPress={save} />` },
    { title: 'A minor action', code: `<Button label="Retry" variant="quiet" size="sm" onPress={retry} />` },
    { title: 'The same action on several rows', code: `<List label="Today's medicines">
  <ListRow
    title="Amlodipine 5 mg"
    detail="Overdue since 08:00"
    detailTone="caution"
    trailing={<Button label="Mark as given" about="Amlodipine" size="sm" onPress={give} />}
  />
</List>` },
    { title: 'Deleting', code: `<Button label="Delete workspace" variant="danger" onPress={confirmDelete} />` },
    { title: 'The next step of the same thing', code: `<Button label={step === 'review' ? 'Pay £48.00' : 'Continue'} onPress={next} />` },
    { title: 'Asking where the hand already is', code: `<Button
  label="Remove"
  about="Ada Marlow"
  size="sm"
  variant="secondary"
  confirm="ask"
  question="Remove Ada?"
  onPress={removeAda}
/>` },
    { title: 'Holding, before something serious', code: `<Button
  label="Hold to close the account"
  variant="danger"
  confirm="hold"
  question="Close the account?"
  doneLabel="Closed"
  onPress={closeAccount}
/>` },
    { title: 'Sliding, on a phone', code: `<Button
  label="Slide to pay £480"
  confirm="slide"
  question="Pay £480?"
  doneLabel="Paid"
  fullWidth
  onPress={pay}
/>` },
    { title: 'The end of something long', code: `<Button label="Send the last chapter" doneLabel="Sent" onPress={send} celebrate />` },
  ],
  wrong: { code: `<Button label="Get started" />
<Button label="Learn more" variant="secondary" />`, why: 'The default pair on every generated page. Neither says what happens. Name the real action, and drop the second if nobody needs it.', instead: `<Button label="Save changes" onPress={save} loading={saving} />` },
  accessibility: ['Button role with onPress, link role with href.', 'Enter and Space press it. Enter alone follows an href.', 'Buttons with the same label need about, or a screen reader reads them all alike.', 'Loading is announced as busy, and focus stays on the button.', 'doneLabel is read aloud when it shows.', 'Touch target is at least 44 on native and 24 on web, whatever the size.'],
  motion: ['Shrinks to 97% under the finger and springs back.', 'With doneLabel the word slides up, and a tick draws itself.', 'With reduced motion only the colour changes.', 'New words take the small, quick movement. It can be pressed while they are still moving.', 'The edge of the button moves out to become the edge of the question, and closes faster than it opened.', 'The colour of a hold and the knob of a slide are tied to the person. Neither moves ahead of them, and both stay with reduced motion.', 'What celebrate throws leaves fast and slows down, and none of it falls over what people read. With reduced motion only the tick and the word change.'],
  responsive: ['Labels wrap with very large text and the button grows. Never truncate a label.', 'On a phone, the main action is usually lg and fullWidth.'],
  performance: ['No animation library. The press uses CSS on web and the platform’s own press state on native.'],
  notesForAI: ['One primary in sight at a time. If two seem equal, make both secondary or ask which matters. In a list, only the row to act on first gets it.', 'Pass either onPress, href or submit. A button that does nothing is a bug.', 'With doneLabel, onPress must return true only when it worked. A caught error returns nothing, so the Button cannot claim Saved by mistake.', 'Use doneLabel when people stay on the page. If the press closes something, use a Toast. Never both for one press.', 'Sentence case, no full stop, no arrow, no exclamation mark.', 'When label changes for the next step, it moves by itself. Do not put a key on it that changes with the step, or nothing moves. If it now does something else, such as Edit and then Delete, it is a different button in a different place.', 'confirm ask is for small things in a list that cannot be undone. If they can, do it at once and offer Undo in a Toast. If people need a sentence to decide, use a Popover with action. If it is serious or could fail, use a Dialog.', 'With ask, label is the answer as well, so it is a verb: Remove, not Yes.', 'hold for a mouse or a finger. slide only on a phone, for sending money or starting something real. Say it in the label, after the facts, and at most once in a product flow.', 'Nobody has to hold or slide. One press from a keyboard, a switch or a screen reader opens the question.', 'celebrate is for the end of something long: the last lesson, a goal met, a book sent. Once in a journey, and never for saving, paying, signing up or anything people do every day.'],
};
