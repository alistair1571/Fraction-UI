import type { Spec } from './types.ts';

export const statusDot: Spec = {
  name: 'StatusDot', status: 'built',
  purpose: 'Says how something is running right now, with a dot and a word.',
  useWhen: ['Things that go up and down by themselves: a server, a sensor, a van, a person being online.'],
  avoidWhen: [
    { when: 'It is a stage that someone moved it to, such as Paid.', use: 'Badge' },
    { when: 'It needs explaining.', use: 'Alert' },
    { when: 'It says that something is new.', use: 'CountBadge' },
  ],
  variants: [
    { name: 'muted', use: 'The default. Off, or not known.' },
    { name: 'positive', use: 'Running.' },
    { name: 'caution', use: 'Running, but look soon.' },
    { name: 'negative', use: 'Not running, and it should be.' },
    { name: 'with a count', use: 'How many people are here at this moment, on a public page or an event.' },
  ],
  states: [
    { name: 'default', behaviour: 'A small dot in the tone, then the word in muted ink. Muted is a ring, not a filled dot.' },
    { name: 'live', behaviour: 'With count. The dot, then the figure and the words. Only the digits that change roll.' },
    { name: 'a large number', behaviour: 'From 1,000 it is rounded: 1.2k. It changes every ten seconds at most.' },
    { name: 'too few', behaviour: 'Under five, nothing. Three people watching is a sad thing to say.' },
    { name: 'cut off', behaviour: 'When count becomes undefined the last figure stays for a minute, and then it goes.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: 'It takes no keys. Nothing in it can be pressed.',
  props: [
    { name: 'label', type: 'string', required: true, note: 'The state in one or two words. Always shown. With count, the words after the figure: watching now.' },
    { name: 'count', type: 'number', note: 'The real number. Under five the dot shows nothing at all. Pass undefined when the connection is lost.' },
    { name: 'tone', type: "'muted' | 'positive' | 'caution' | 'negative'", default: "'muted'", note: 'What the state means.' },
  ],
  tokens: ['border.focus', 'color.caution', 'color.ink', 'color.inkMuted', 'color.negative', 'color.positive', 'motion.effect', 'motion.moveFast', 'space.pair', 'space.tight', 'text.caption', 'text.micro'],
  usage: `<ListRow title="Workshop sensor" detail="Derby" trailing={<StatusDot label="Online" tone="positive" />} />`,
  examples: [
    { title: 'Not running', code: `<StatusDot label="Offline since 09:40" tone="negative" />` },
    { title: 'How many are watching', code: `<StatusDot tone="positive" count={viewers} label="watching now" />` },
  ],
  wrong: { code: `<span className="dot green pulse" />`, why: 'Colour alone, so some people cannot read it, and a pulse that never stops.', instead: `<StatusDot label="Online" tone="positive" />` },
  accessibility: ['A count is not announced when it changes. It would never stop.', 'The word carries the meaning. The dot is hidden from screen readers.', 'Every dot meets 3:1 against what it sits on.'],
  motion: ['The dot never blinks, even when live.', 'With count, digits roll up when it rises and down when it falls.'],
  responsive: ['Never wraps. Shorten the words.'],
  performance: ['Plain text with a mark. No cost worth measuring.'],
  notesForAI: ['count is counted, never made up and never padded. Never beside a price, to press people to buy.', 'For a figure on a dashboard use MetricCard with live.', 'Badge or dot: if a person set it, use Badge. If it changes by itself, use this.', 'In a list where nearly all are fine, show only the ones that are not.', 'Never leave the word out.'],
};
