import type { Spec } from './types.ts';

export const cookieConsent: Spec = {
  name: 'CookieConsent', status: 'built', webOnly: true,
  purpose: 'Asks before using cookies that are not needed, with refusing as easy as accepting.',
  useWhen: ['A site that measures visits, remembers people for adverts, or embeds things that do.'],
  avoidWhen: [
    { when: 'The site only uses cookies it cannot work without. Then nothing needs asking.', use: 'Link' },
    { when: 'It is any other question.', use: 'Dialog' },
    { when: 'It is news.', use: 'AnnouncementBar' },
  ],
  variants: [
    { name: 'asking', use: 'The default. Two equal buttons and a way to choose.' },
    { name: 'choosing', use: 'The same card, opened up, with a Switch for each kind.' },
  ],
  states: [
    { name: 'asking', behaviour: 'A card at the bottom left. The page behind stays clear and works.' },
    { name: 'choosing', behaviour: 'Every kind is off. The needed ones say Always on, with no Switch.' },
    { name: 'answered', behaviour: 'Gone. It comes back only from the Cookies link in the footer, with their choices as they left them.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { state: 'answered' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Reaches it after the page. It does not take focus by itself.' }, { keys: ['Enter'], does: 'Gives that answer, or opens the kinds.' }, { keys: ['Space'], does: 'Turns a kind on or off.' }],
  props: [
    { name: 'open', type: 'boolean', required: true, note: 'True until there is an answer, and again from the footer link.' },
    { name: 'kinds', type: '{ id: string; label: string; detail: string }[]', required: true, note: 'The ones that are not needed. Say what each is for, in one sentence.' },
    { name: 'onChoose', type: '(allowed: string[]) => void', required: true, note: 'The ids they allowed. An empty list is a no. Save it with the date.' },
    { name: 'policyHref', type: 'string', required: true, note: 'Where the full list is.' },
    { name: 'allowed', type: 'string[]', note: 'What they allowed before, when they come back to change it.' },
    { name: 'text', type: 'string', note: 'What you would use them for, in one sentence. There is a plain one already.' },
  ],
  tokens: ['border.card', 'border.focus', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.surface', 'radius.card', 'radius.tag', 'shadow.overlay', 'size.controlLg', 'space.group', 'space.inset', 'space.pair', 'space.related', 'text.caption', 'text.strong', 'motion.effect', 'motion.enter', 'motion.leave', 'motion.move', 'motion.moveFast'],
  usage: `<CookieConsent
  open={asking}
  policyHref="/cookies"
  onChoose={saveChoice}
  kinds={[
    {
      id: 'visits',
      label: 'Counting visits',
      detail: 'Shows us which pages are used.',
    },
    {
      id: 'adverts',
      label: 'Adverts',
      detail: 'Lets us show our adverts to you on other sites.',
    },
  ]}
/>`,
  examples: [
    { title: 'Coming back to change it', code: `<CookieConsent
  open={changing}
  allowed={['visits']}
  policyHref="/cookies"
  onChoose={saveChoice}
  kinds={kinds}
/>` },
  ],
  wrong: { code: `<Dialog open title="We value your privacy" action={{ label: 'Accept all', onPress: accept }} cancelLabel="Manage options" />`, why: 'It blocks the page and hides the no behind another screen. In the UK and the EU, refusing has to be as easy as accepting.', instead: `<CookieConsent open={asking} policyHref="/cookies" onChoose={saveChoice} kinds={kinds} />` },
  accessibility: ['A region with a name, early in the page, so the keyboard reaches it soon.', 'It does not trap focus. People can use the page without answering.', 'Both answers have the same size, colour and weight.', 'Escape does nothing, because closing is not an answer.'],
  motion: ['It slides up from below the screen once, after the page has been drawn. It does not fade on the way.', 'On Choose, the card grows upwards and the switches open in place, with no second screen.', 'After an answer it sinks back below the edge, faster than it came.'],
  responsive: ['On a phone it is as wide as the screen, less a small edge, with the two answers side by side.', 'Web only. Apps ask through the phone’s own question.'],
  performance: ['Load nothing that sets these cookies before there is a yes. That includes embedded video and maps.'],
  notesForAI: ['Refuse and Accept are both secondary buttons. Never make one of them stand out.', 'No switch starts on.', 'Put a Cookies link in the footer that opens it again.', 'It only draws the question and passes on the answer. The site must obey it.'],
};
