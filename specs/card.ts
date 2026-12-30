import type { Spec } from './types.ts';

export const card: Spec = {
  name: 'Card', status: 'built',
  purpose: 'Sets one group of related things apart from the rest of the screen.',
  useWhen: ['Several facts and actions belong to one subject.', 'Holding a List.'],
  avoidWhen: [
    { when: 'Space or a heading already separates the group.', use: 'Stack' },
    { when: 'It would hold a single line.', use: 'ListRow' },
    { when: 'It interrupts to ask something.', use: 'Dialog' },
    { when: 'It reports a problem or result.', use: 'Alert' },
  ],
  variants: [
    { name: 'surface', use: 'The default. Sits on the canvas.' },
    { name: 'sunken', use: 'A tile inside a card, or a quieter group.' },
    { name: 'pressable', use: 'With href or onPress. The whole card is one target.' },
    { name: 'opens', use: 'With more. It opens where it stands, to show the rest of the same thing.' },
    { name: 'opens over', use: 'With grows over, in a grid of cards. The open one takes the whole row.' },
    { name: 'shines', use: 'With shine. For something the person owns: a membership, a pass or a prize.' },
  ],
  states: [
    { name: 'default', behaviour: 'Separated by a hairline, with no shadow.' },
    { name: 'hover', behaviour: 'Web only, pressable cards only. The edge darkens.' },
    { name: 'pressed', behaviour: 'Pressable cards only. Same press as Button.' },
    { name: 'focus', behaviour: 'Pressable cards only. Focus ring outside the edge on web. Native uses the system’s own.' },
    { name: 'closed', behaviour: 'With more. The title, the most useful facts, and an arrow at the right of the title.' },
    { name: 'open', behaviour: 'With more. The card grows from where it is, and the arrow turns. What was there before stays at the top.' },
    { name: 'another opens', behaviour: 'With grows over. The first closes as the second opens.' },
    { name: 'leaning', behaviour: 'With shine. It leans up to 8 degrees after the pointer, or a finger held on it, and a faint band of slate and gold slides the other way, as on foil. Let go, it lies flat with a small bounce. Muted words take the full ink, so that they can be read on the band.' },
  ],
  required: {
    loading: { page: 'Put a Skeleton inside it.' },
    empty: { page: 'Put an EmptyState inside it.' },
    error: { page: 'Put an Alert in place of it, or an EmptyState with kind="broken" inside it.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to a pressable card, or to the controls inside one that is not.' }, { keys: ['Enter'], does: 'Opens a pressable card.' }, { keys: ['Space'], does: 'Presses a card that has onPress.' }],
  props: [
    { name: 'children', type: 'ReactNode', required: true, note: 'The content, spaced by the card.' },
    { name: 'title', type: 'string', note: 'What the group is.' },
    { name: 'level', type: '2 | 3 | 4', default: '2', note: 'Heading level of the title.' },
    { name: 'action', type: 'ReactNode', note: 'One Link or quiet Button beside the title.' },
    { name: 'tone', type: "'surface' | 'sunken'", default: "'surface'", note: 'How far it stands forward.' },
    { name: 'inset', type: "'card' | 'none'", default: "'card'", note: 'none lets a List or picture reach the edges, with no gaps added. Pad anything else yourself with a Stack inset.' },
    { name: 'more', type: 'ReactNode', note: 'What shows when it is open. Needs a title, and allows no href, onPress or action.' },
    { name: 'open', type: 'boolean', note: 'Leave it out and the card looks after itself.' },
    { name: 'onOpen', type: '(open: boolean) => void', note: 'Opened or closed.' },
    { name: 'grows', type: "'down' | 'over'", default: "'down'", note: 'down pushes the rest along. over takes the width of its row, for a grid of cards.' },
    { name: 'href', type: 'string', note: 'Makes the whole card a link. Needs a title, and allows no action or other controls.' },
    { name: 'onPress', type: '() => void', note: 'Makes the whole card a button. Needs a title, and allows no action or other controls.' },
    { name: 'shine', type: 'boolean', default: 'false', note: 'For a membership, a pass or a prize. Not with more or grows.' },
  ],
  parts: [{ name: 'Tray', purpose: 'A soft frame holding one card, with its explanation underneath. For showing a product, not for app screens.', props: [
    { name: 'children', type: 'ReactElement', required: true, note: 'Exactly one Card.' },
    { name: 'title', type: 'string', required: true, note: 'What the card shows.' },
    { name: 'detail', type: 'string', note: 'One or two sentences under the title.' },
    { name: 'level', type: '2 | 3 | 4', default: '3', note: 'Heading level of the title.' },
  ] }],
  tokens: ['border.card', 'border.divider', 'border.focus', 'color.canvas', 'color.data1', 'color.data2', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.lineSoft', 'color.surface', 'color.tray', 'motion.effect', 'motion.effectFast', 'motion.move', 'motion.moveFast', 'radius.card', 'radius.tag', 'radius.tray', 'shadow.card', 'shadow.lift', 'space.block', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.tight', 'text.heading', 'text.small'],
  usage: `<Card title="Delivery" action={<Link href="/address" standalone>Edit address</Link>}>
  <Text>14 Mill Lane, Derby</Text>
</Card>`,
  examples: [
    { title: 'Holding a list, edge to edge', code: `<Card title="This week" inset="none">
  <List label="This week">
    <ListRow title="Monday" value="6 drops" />
    <ListRow title="Tuesday" value="9 drops" />
  </List>
</Card>` },
    { title: 'Shown on a marketing page', code: `<Tray title="Every room in one view" detail="Usage by room, updated each half hour.">
  <Card title="Usage"><UsageChart /></Card>
</Tray>` },
    { title: 'The whole card opens something', code: `<Card title="Import a spreadsheet" href="/import">
  <Text tone="muted">CSV or Excel, up to 5,000 rows</Text>
</Card>` },
    { title: 'More about the same thing', code: `<Card title="Pier Road boiler" more={<BoilerHistory />}>
  <Text>Serviced 4 March. Next in March 2027</Text>
</Card>` },
    { title: 'Something people own', code: `<Card title="Friend of the pier" shine>
  <Text kind="caption" tone="muted">Since May 2021. Number 118</Text>
</Card>` },
  ],
  wrong: { code: `<Stack gap="group" rowFrom="medium">
  <Card title="Fast">…</Card><Card title="Secure">…</Card><Card title="Simple">…</Card>
</Stack>`, why: 'Three equal cards of adjectives. It fills space without saying anything. Show one real thing, or write one sentence.', instead: `<Card title="Last delivery">
  <Text>Left at 14 Mill Lane at 10:42</Text>
</Card>` },
  accessibility: ['The title is a real heading.', 'A pressable card is one stop named by its title, and holds no other controls.', 'One that opens says whether it is open. What is closed cannot be reached.'],
  motion: ['A pressable card lifts a little under the pointer, and gives under the finger as Button does.', 'One that opens grows edge first, and what is inside follows. Closing is faster.', 'In a grid its neighbours slide to their new places. None of them jumps or fades.', 'With reduced motion it opens at once.', 'Cards never fade in as people scroll.', 'With shine, the lean is tied to the pointer, with a slight delay. With reduced motion it stays flat, and the band is still there.'],
  responsive: ['Fills its container. The parent Stack decides how many sit side by side.', 'In an app grows over needs a parent that wraps. On a phone cards are in one column, so it is the same as down.'],
  performance: ['Shadows cost more than lines. In long lists use one card around a List.'],
  notesForAI: ['Never put a Card in a Card. Tray is the only frame that may hold one.', 'Try the screen without the card first. Keep it only if the grouping becomes unclear.', 'Do not add a coloured stripe, gradient or tinted border.', 'more is for the rest of one thing. A list of questions is an Accordion, and a form or a long text gets a page.', 'Show the most useful fact while it is closed, so that most people need not open it.', 'shine: one on a screen, and only for something that belongs to the person. Never on a plan, an offer or a product, to make it look better than the others.'],
};
