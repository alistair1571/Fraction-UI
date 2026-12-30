import type { Spec } from './types.ts';

export const progress: Spec = {
  name: 'Progress', status: 'built',
  purpose: 'Shows how far something has got, in words and as a line.',
  useWhen: ['A wait of more than a few seconds that can be measured: an upload, an import.', 'An amount used out of a limit: 14 of 20 seats.'],
  avoidWhen: [
    { when: 'Content is on its way and its shape is known.', use: 'Skeleton' },
    { when: 'A button is working. It shows that itself.', use: 'Button' },
    { when: 'It compares several amounts. That is a chart.', use: 'Card' },
  ],
  variants: [
    { name: 'known', use: 'The default. The line fills as it goes.' },
    { name: 'unknown', use: 'Leave out value. A short piece moves along the line, for waits that cannot be measured.' },
    { name: 'limit', use: 'Set limit for an amount used, which does not move. Takes a tone near the end.' },
  ],
  states: [
    { name: 'going', behaviour: 'The label on the left, the amount on the right, a 4 line below.' },
    { name: 'finished', behaviour: 'Full, and the words change to say so. Then the real result takes its place.' },
    { name: 'near the limit', behaviour: 'The line takes the caution or negative colour, and the words say why.' },
    { name: 'mark, going', behaviour: 'A small ring turns before the words. With a value it fills instead.' },
    { name: 'mark, done', behaviour: 'The ring closes, a tick draws itself inside, and the words roll to the result.' },
    { name: 'mark, failed', behaviour: 'The ring closes round a cross. The words say what went wrong.' },
    { name: 'words, going', behaviour: 'A soft light passes slowly through the words, from left to right.' },
  ],
  required: {
    loading: { state: 'going' },
    empty: { state: 'going' },
    error: { state: 'mark, failed' },
  },
  keyboard: 'It takes no keys. Nothing in it can be pressed.',
  props: [
    { name: 'label', type: 'string', required: true, note: 'What is happening or being measured: Uploading photos.' },
    { name: 'value', type: 'number', note: 'How far it has got. Leave out if that is not known.' },
    { name: 'max', type: 'number', default: '100', note: 'What finished means.' },
    { name: 'amount', type: 'string', note: 'The figure in words: 3 of 12.' },
    { name: 'detail', type: 'string', note: 'What to expect: About 2 minutes left.' },
    { name: 'limit', type: 'boolean', default: 'false', note: 'It is an amount used, not something under way. Read aloud as a meter.' },
    { name: 'tone', type: "'default' | 'caution' | 'negative'", default: "'default'", note: 'Only for a limit that is close or passed.' },
    { name: 'look', type: "'line' | 'mark' | 'words'", default: "'line'", note: 'line for a wait that people watch. mark is a small ring before the words, for a step that ends. words has no ring, for an answer that is being prepared.' },
    { name: 'result', type: "'done' | 'failed'", note: 'With mark. Turns the ring into a tick or a cross. Change label to say what happened.' },
  ],
  tokens: ['border.control', 'color.caution', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.positive', 'motion.effect', 'motion.move', 'motion.moveFast', 'size.iconMd', 'space.group', 'space.pair', 'space.related', 'text.caption', 'text.small', 'text.strong'],
  usage: `<Progress label="Uploading photos" value={3} max={12} amount="3 of 12" />`,
  examples: [
    { title: 'A wait that cannot be measured', code: `<Progress
  label="Reading your statement"
  detail="Usually under a minute. You can leave this page."
/>` },
    { title: 'Close to a limit', code: `<Progress
  limit
  label="Seats"
  value={19}
  max={20}
  amount="19 of 20"
  tone="caution"
  detail="One seat left"
/>` },
    { title: 'A step that ends', code: `<Progress
  look="mark"
  label={checked ? 'Bank details checked' : 'Checking your bank details'}
  result={checked ? 'done' : undefined}
/>` },
    { title: 'An answer that is being prepared', code: `<Progress look="words" label="Reading 14 invoices" />` },
  ],
  wrong: { code: `<Progress label="Profile strength" value={65} />`, why: 'Sixty-five percent of what? A made-up score that only makes people feel behind.', instead: `<Progress limit label="Storage" value={6.2} max={15} amount="6.2 of 15 GB" />` },
  accessibility: ['A progress bar while something is happening, a meter for a limit. Both are named by the label.', 'The amount is read as written, not as a percentage.', 'Progress is announced at the start and the end, not at every step.', 'The filled part meets 3:1 against the page.'],
  motion: ['The line grows to its new place and never goes back.', 'With reduced motion, the unknown line stays still and the words carry it.', 'The light through the words takes two seconds to pass, and rests between. With reduced motion the ring and the light stand still.'],
  responsive: ['As wide as its container. The amount moves under the label when there is no room.'],
  performance: ['Update it a few times a second at most.'],
  notesForAI: ['An amount out of a limit always takes limit.', 'Always pass amount when there is a real one. The line alone says little.', 'Never fake progress that is not measured. Leave value out.', 'No large rings, and no circle with a percentage inside. The only ring is the small one that look mark draws before a line of words.', 'Say if it is safe to leave the page.', 'line for a wait people watch. mark for a list of steps. words for an assistant that is thinking. When it has finished, the words go and the answer takes their place.', 'Say what is really happening: Reading 14 invoices. Not Working some magic.', 'A Button shows this by itself. Do not put one beside a Button. No other component has a light passing over it.'],
};
