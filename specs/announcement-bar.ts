import type { Spec } from './types.ts';

export const announcementBar: Spec = {
  name: 'AnnouncementBar', status: 'built',
  purpose: 'One message across the top of the whole site or app.',
  useWhen: ['Everyone needs to know, on every page: a planned pause, a change of terms, delivery over a holiday.', 'With trial, how long someone has left to try the product.'],
  avoidWhen: [
    { when: 'It is about this page only.', use: 'Alert' },
    { when: 'It confirms what someone just did.', use: 'Toast' },
    { when: 'It is news for one person.', use: 'NotificationList' },
    { when: 'It is about a feature that a plan would add.', use: 'UpgradePrompt' },
  ],
  variants: [
    { name: 'message', use: 'The default. One sentence, and somewhere to read more.' },
    { name: 'trial', use: 'With trial. Days left, a thin line for how much is used, and what to do.' },
  ],
  states: [
    { name: 'default', behaviour: 'A quiet grey band above the navigation. The words are in the centre, the cross at the end.' },
    { name: 'needs attention', behaviour: 'With tone caution. A warning icon before the words. The band stays grey.' },
    { name: 'trial, last three days', behaviour: 'Gets the warning icon by itself, and can no longer be closed.' },
    { name: 'closed', behaviour: 'Gone, and the page moves up. It stays closed for this person until the message changes.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the link, then to the cross.' }, { keys: ['Enter'], does: 'Follows it, or closes the band.' }],
  props: [
    { name: 'text', type: 'string', required: true, note: 'One sentence, under about 90 characters.' },
    { name: 'action', type: '{ label: string; href?: string; onPress?: () => void }', note: 'Two or three words: See the dates.' },
    { name: 'tone', type: "'muted' | 'caution'", default: "'muted'", note: 'caution for something that will affect their work.' },
    { name: 'trial', type: '{ left: number; total: number }', note: 'Days left, and days in all. Writes 9 days left before text.' },
    { name: 'onClose', type: '() => void', note: 'Lets people put it away. Remember it for them. Leave out if they must know.' },
  ],
  tokens: ['border.control', 'border.focus', 'color.action', 'color.caution', 'color.focus', 'color.ink', 'color.inkMuted', 'color.sunken', 'radius.tag', 'size.controlLg', 'space.inset', 'space.pair', 'space.related', 'space.tight', 'text.small', 'text.strong', 'motion.effect', 'motion.move', 'motion.moveFast', 'motion.touch'],
  usage: `<AnnouncementBar
  text="We are closed from 24 to 27 December."
  action={{ label: 'See delivery dates', href: '/delivery' }}
  onClose={hideNotice}
/>`,
  examples: [
    { title: 'A trial', code: `<AnnouncementBar
  trial={{ left: 9, total: 14 }}
  text="Your projects stay safe when it ends."
  action={{ label: 'Choose a plan', href: '/plans' }}
  onClose={hideUntilTomorrow}
/>` },
    { title: 'Planned work', code: `<AnnouncementBar tone="caution" text="Payments pause tonight from 23:00 to 23:30." />` },
  ],
  wrong: { code: `<AnnouncementBar text="🎉 Big news! We just launched our amazing new dashboard! 🚀" />`, why: 'It shouts, says nothing useful and takes a line from every page.', instead: `<AnnouncementBar text="You can now export any report as a PDF." action={{ label: 'See how', href: '/help/export' }} onClose={hideNotice} />` },
  accessibility: ['A landmark named Announcement, first on the page.', 'It is not announced over what people are doing. One that arrives while they are there waits for a pause.', 'The icon only repeats the words.'],
  motion: ['It is in place when the page opens. One that arrives later slides down and moves the page with it.', 'On closing it folds up and the page follows in the same movement, so nothing jumps.', 'The trial line fills to its new place when a day has passed.'],
  responsive: ['On a phone the words wrap to two lines at most and the action goes after them.', 'In an app it sits under the top safe area.'],
  performance: ['Decide on the server whether to show it, so the page does not shift as it loads.'],
  notesForAI: ['One at a time. If there are two, the more urgent wins.', 'No emoji, and no New! label.', 'Do not count down in hours or minutes to hurry people.', 'In a trial, say what happens to their work at the end.'],
};
