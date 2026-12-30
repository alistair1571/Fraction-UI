import type { Prop } from './types.ts';

/** What the parts of a website share, so that one learnt is all learnt. */
export const sectionProps = {
  title: { name: 'title', type: 'string', required: true, note: 'One sentence that only this product could say. Set in serif.' },
  text: { name: 'text', type: 'string', note: 'One or two sentences of plain fact under the title.' },
  action: { name: 'action', type: 'ReactNode', note: 'One Button or one Link, named by what happens: Ask for a trial.' },
  level: { name: 'level', type: '2 | 3', default: '2', note: 'Heading level of the title, to match the page.' },
} satisfies Record<string, Prop>;

export const real = 'Never make up a customer, a quote, a figure or a price. Ask for the real one, or leave the section out.';
export const still = 'Nothing fades or slides in as people scroll. It is there when they get to it.';
export const plainWords = 'No words that fit any company: seamless, powerful, all in one place. Say what it does.';
