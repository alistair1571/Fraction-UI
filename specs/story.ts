import type { Prop } from './types.ts';

/** What every picture that plays shares, so that one learnt is all learnt. */
export const storyProps = {
  label: { name: 'label', type: 'string', required: true, note: 'What it shows, in a few words: How an order moves. Shown above it, and its name when read aloud.' },
  summary: { name: 'summary', type: 'string', required: true, note: 'The point of it, in one true sentence. Read aloud in place of the drawing.' },
} satisfies Record<string, Prop>;

export const storyStates = [
  { name: 'at rest', behaviour: 'The whole picture, complete and still. Someone who never presses Play has missed nothing but the movement.' },
  { name: 'playing', behaviour: 'Play becomes Pause. It goes through once, waits at each step long enough to read it, and ends at rest.' },
];
export const storyReading = [
  'It never plays by itself. Play is a button, it can be paused at any moment, and pressing the picture pauses it too.',
  'Each step is read out as it comes when people press Play or a step, and is in the page as words from the start.',
];
export const storyStill = 'With reduced motion there is no travelling. Each step fades to the next, and Play still goes through them.';
export const storyCost = 'Only what moves is drawn again. It stops when it is off the screen or the tab is hidden.';
export const trueToIt = 'Draw what really happens. Do not add a box, a step or a figure to make it look cleverer. Ask how it works if you do not know.';
