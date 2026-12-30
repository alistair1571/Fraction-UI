import type { Spec } from './types.ts';

export const breadcrumb: Spec = {
  name: 'Breadcrumb', status: 'built',
  purpose: 'Shows where this page sits, and the way back up.',
  useWhen: ['A page two or more levels down: Projects, Mill Lane, Invoice 1042.', 'People arrive from a search or a shared link and cannot tell where they are.'],
  avoidWhen: [
    { when: 'The page is one of the main sections.', use: 'PageHeader' },
    { when: 'It shows steps in a task.', use: 'Stepper' },
    { when: 'It is a single way back in a sentence.', use: 'Link' },
  ],
  variants: [
    { name: 'default', use: 'Every level, as muted links, then this page.' },
    { name: 'folded', use: 'By itself, when there are more than four or they do not fit. The middle ones go into a Menu.' },
  ],
  states: [
    { name: 'default', behaviour: 'Muted links with a small chevron between. This page is in the ink colour and is not a link.' },
    { name: 'hover', behaviour: 'The link turns to the ink colour.' },
    { name: 'folded', behaviour: 'The first and the last two stay. Three dots open the rest.' },
    { name: 'a long name', behaviour: 'Cut in the middle at about 32 characters, with the whole name on hover.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves from level to level. This page is not a stop.' }, { keys: ['Enter'], does: 'Goes to the level, or opens the folded ones.' }],
  props: [
    { name: 'items', type: '{ label: string; href: string }[]', required: true, note: 'The levels above, highest first.' },
    { name: 'current', type: 'string', required: true, note: 'This page. The same words as its title.' },
  ],
  tokens: ['border.card', 'border.divider', 'border.focus', 'color.action', 'color.canvas', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.sunken', 'color.surface', 'motion.effect', 'motion.effectFast', 'motion.enter', 'motion.enterSmall', 'motion.leave', 'motion.leaveSmall', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.card', 'radius.control', 'radius.sheet', 'radius.tag', 'shadow.overlay', 'size.controlLg', 'size.iconLg', 'size.iconMd', 'size.iconSm', 'size.row', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.section', 'space.tight', 'text.body', 'text.caption', 'text.heading', 'text.small', 'text.strong'],
  usage: `<Breadcrumb
  items={[
    { label: 'Projects', href: '/projects' },
    { label: 'Mill Lane kitchen', href: '/projects/mill-lane' },
  ]}
  current="Invoice 1042"
/>`,
  examples: [
    { title: 'Deep in a folder', code: `<Breadcrumb items={foldersAbove} current="March statements" />` },
  ],
  wrong: { code: `<Breadcrumb items={[{ label: 'Home', href: '/' }]} current="Settings" />`, why: 'One level down from a main section. The navigation already says it, so this is a line of noise.', instead: `<PageHeader title="Settings" />` },
  accessibility: ['A navigation landmark named Breadcrumb, with a real ordered list.', 'This page is marked as the current one.', 'The chevrons are hidden from screen readers.'],
  motion: ['On going one level down, the new name slides in from the right after its chevron. On going up, it leaves the same way.', 'The three dots open the levels in place: they push apart to make room.'],
  responsive: ['On a phone it is one link back to the level above, with a chevron: Mill Lane kitchen. The rest is not needed there.', 'In an app the same link is the back button at the top left.'],
  performance: ['Links and text only.'],
  notesForAI: ['Do not put it on main sections. It starts at the second level down.', 'PageHeader draws it from its own crumbs prop. Do not place both.', 'It follows how things are filed, not where the person has just been.'],
};
