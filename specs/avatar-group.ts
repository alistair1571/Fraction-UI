import type { Spec } from './types.ts';

export const avatarGroup: Spec = {
  name: 'AvatarGroup', status: 'built',
  purpose: 'Shows which people are on one thing, in the space of a few letters.',
  useWhen: ['Who is on a project, a booking or a conversation, in a row or header.'],
  avoidWhen: [
    { when: 'The names matter. List them.', use: 'ListRow' },
    { when: 'It is one person.', use: 'Avatar' },
  ],
  variants: [
    { name: 'default', use: 'Up to three people, then how many more.' },
    { name: 'here now', use: 'With live. Who has this open now, and what each of them is doing.' },
  ],
  states: [
    { name: 'all shown', behaviour: 'Everyone, when they fit.' },
    { name: 'with more', behaviour: 'The last place holds +4, in the same quiet fill as initials.' },
    { name: 'ringed', behaviour: 'With live. A ring around each face, in one of the five data colours. The same colour marks their place on the page.' },
    { name: 'someone comes', behaviour: 'Their face opens at the start, and the others move along.' },
    { name: 'someone goes', behaviour: 'Fades for ten seconds first, so that a lost connection does not make faces flicker.' },
    { name: 'opened', behaviour: 'Pressing the group lists everyone with what they are doing. Pressing a person goes there.' },
    { name: 'only you', behaviour: 'Shows nothing.' },
  ],
  required: {
    loading: { page: 'Use a Skeleton in the shape of a line.' },
    empty: { page: 'It draws nothing. Write Nobody yet if that matters.' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: 'Tab goes to the button that shows the rest, when it is there. Enter opens it and Esc closes it.',
  props: [
    { name: 'people', type: '{ name: string; src?: string; doing?: string; color?: 1 | 2 | 3 | 4 | 5; onPress?: () => void }[]', required: true, note: 'Real people on this thing, the most relevant first. With live, doing says where they are: Editing Prices. onPress goes to it. color is the data colour that marks their place on the page. Without it each gets the next free one.' },
    { name: 'live', type: 'boolean', default: 'false', note: 'These are the people who are here now.' },
    { name: 'max', type: 'number', default: '3', note: 'How many faces before the count.' },
    { name: 'total', type: 'number', note: 'How many there are, if people holds only some of them.' },
    { name: 'size', type: "'sm' | 'md'", default: "'sm'", note: '24 or 32.' },
  ],
  tokens: ['border.card', 'border.focus', 'color.canvas', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.sunken', 'color.surface', 'motion.effect', 'motion.effectFast', 'motion.effectSlow', 'motion.enter', 'motion.enterSmall', 'motion.leave', 'motion.leaveSmall', 'motion.moveFast', 'radius.card', 'radius.control', 'radius.sheet', 'shadow.overlay', 'size.controlLg', 'size.iconLg', 'space.group', 'space.pair', 'space.related', 'space.section', 'space.tight', 'text.caption', 'text.micro', 'text.strong'],
  usage: `<ListRow title="Kitchen, Mill Lane" detail="Starts 11 January" trailing={<AvatarGroup people={crew} />} href="/jobs/18" />`,
  examples: [
    { title: 'With some not fetched', code: `<AvatarGroup people={firstThree} total={12} size="md" />` },
    { title: 'Who is here now', code: `<AvatarGroup
  live
  people={[
    { name: 'Asha Rao', doing: 'Editing Prices', onPress: goToPrices },
    { name: 'Tom Hale', doing: 'Reading' },
  ]}
/>` },
  ],
  wrong: { code: `<AvatarGroup people={stockFaces} />
<Text>Loved by 10,000+ teams</Text>`, why: 'Faces used to look popular. Nobody can check them, and every generated landing page has them.', instead: `<Text>Used by 14 joinery workshops in Derbyshire</Text>` },
  accessibility: ['Read as one sentence: Ada Marlow, Ben Ode and 4 others.', 'The faces and +4 are not separate stops. With live the group is one button: Here now, and the names.', 'Coming and going is not announced. It would never stop.'],
  motion: ['Still, unless live.', 'With live, faces slide along to let one in and close up when one goes. Pointing at a face lifts it a little.'],
  responsive: ['Same at every width. Lower max where room is short.'],
  performance: ['Pass the few that show and a total, not all of them.'],
  notesForAI: ['Only people who are really on this thing. Never on a marketing page to suggest popularity.', 'Without live it cannot be pressed. Let its row or card open the full list.', 'With live, leave out the person looking, and tell people that others can see them here.', 'The names must be one press away.'],
};
