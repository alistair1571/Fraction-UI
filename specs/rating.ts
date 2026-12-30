import type { Spec } from './types.ts';

export const rating: Spec = {
  name: 'Rating', status: 'built',
  purpose: 'A score out of five, given or shown.',
  useWhen: ['Someone judges a thing they bought, a visit or an answer.', 'A page shows what buyers thought, with how many there were.'],
  avoidWhen: [
    { when: 'Yes or no is enough.', use: 'SegmentedControl' },
    { when: 'It is one person’s own words.', use: 'Testimonial' },
    { when: 'It is a measure with a good range.', use: 'Gauge' },
  ],
  variants: [
    { name: 'given', use: 'With onChange. Five stars to press.' },
    { name: 'shown', use: 'Without it. The figure in words, a star, and how many people.' },
    { name: 'shown in full', use: 'With spread. How many gave each score.' },
  ],
  states: [
    { name: 'empty', behaviour: 'Five outlined stars. It never starts with a score already filled in.' },
    { name: 'pointing', behaviour: 'The stars fill up to the pointer, and a word says what it means: Good.' },
    { name: 'chosen', behaviour: 'Filled with gold. The word stays. Pressing the same star again takes it off.' },
    { name: 'a part of a star', behaviour: 'Only when shown. 4.3 fills a third of the fifth.' },
    { name: 'too few', behaviour: 'Under five people there is no average. It says 3 reviews.' },
    { name: 'error', behaviour: 'From FormField: Choose from one to five stars.' },
    { name: 'disabled', behaviour: 'Muted, and cannot be pressed.' },
  ],
  required: {
    loading: { page: 'Turn it off with disabled until its choices are here.' },
    empty: { state: 'empty' },
    error: { state: 'error' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the stars, on the one that is chosen.' }, { keys: ['←', '→'], does: 'Choose fewer or more.' }, { keys: ['Space'], does: 'Chooses the star in focus, or takes it off.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'What is judged: Your visit.' },
    { name: 'value', type: 'number | null', required: true, note: 'From 1 to 5, or null for no answer yet. An average when shown.' },
    { name: 'onChange', type: '(value: number | null) => void', note: 'Makes it something to answer.' },
    { name: 'words', type: '[string, string, string, string, string]', default: "['Poor', 'Not great', 'Fine', 'Good', 'Excellent']", note: 'What each star means, lowest first.' },
    { name: 'count', type: 'number', note: 'Needed when shown. How many people gave one.' },
    { name: 'href', type: 'string', note: 'Where the reviews are.' },
    { name: 'spread', type: '[number, number, number, number, number]', note: 'How many gave each score, from one star to five.' },
    { name: 'disabled', type: 'boolean', default: 'false', note: 'Not available now.' },
  ],
  tokens: ['border.focus', 'color.controlLine', 'color.data1', 'color.focus', 'color.ink', 'color.inkMuted', 'color.sunken', 'motion.effect', 'motion.effectFast', 'motion.move', 'motion.moveFast', 'radius.tag', 'size.controlLg', 'space.group', 'space.pair', 'space.related', 'space.tight', 'text.caption', 'text.figure', 'text.small', 'text.strong'],
  usage: `<Rating label="Your visit" value={score} onChange={setScore} />`,
  examples: [
    { title: 'What others thought', code: `<Rating label="Sea Salt Loaf" value={4.3} count={218} href="/sea-salt-loaf/reviews" />` },
    { title: 'How many gave each', code: `<Rating label="Sea Salt Loaf" value={4.3} count={218} spread={[6, 9, 21, 60, 122]} />` },
  ],
  wrong: { code: `<Rating label="Sea Salt Loaf" value={5} count={2} />`, why: 'Two friends of the baker are not an average. A perfect five from two people makes every other score look false.', instead: `<Rating label="Sea Salt Loaf" value={null} count={2} href="/sea-salt-loaf/reviews" />` },
  accessibility: ['Five radio buttons in a group: 4 stars, Good. Arrow keys move between them.', 'Shown, it is read as one sentence: 4.3 out of 5, from 218 reviews.', 'The word shows under the stars, so gold is never the only sign.', 'Each star is a target of 40.'],
  motion: ['The stars fill one after another up to the pointer, quickly.', 'The one that is pressed gives a small bounce. The word crosses over to the next.', 'The bars of the spread do not grow when the page loads. They move only when the figures change.'],
  responsive: ['Given, the stars are 28 and spread to 44 apart on a phone.', 'Shown, it fits on one line with the price.'],
  performance: ['Plain drawings, with no pictures.'],
  notesForAI: ['Always pass count when showing a score. Under five people it shows no average.', 'Never start with a value. That is a nudge, and it spoils the answer.', 'Never round up. 4.3 is written 4.3.', 'Ask for the words after the stars, and make them optional.', 'Do not show only the good ones. Show them all, or none.'],
};
