import type { Spec } from './types.ts';

export const iconButton: Spec = {
  name: 'IconButton', status: 'built',
  purpose: 'A button shown as an icon, for familiar actions where a word will not fit.',
  useWhen: ['Close, back, search, more and similar actions people already know.', 'Toolbars, headers and the end of a field.'],
  avoidWhen: [
    { when: 'The action is unfamiliar or important.', use: 'Button' },
    { when: 'It cannot be pressed.', use: 'Icon' },
    { when: 'It opens several actions.', use: 'Menu' },
  ],
  variants: [
    { name: 'plain', use: 'No fill. The default, for headers and toolbars.' },
    { name: 'filled', use: 'Soft fill, where it needs to stand apart from content.' },
    { name: 'primary', use: 'Action fill, for the one main action, such as send in a chat.' },
  ],
  states: [
    { name: 'default', behaviour: 'Icon centred in a square target.' },
    { name: 'hover', behaviour: 'Web only. Sunken fill, and the label as a tooltip.' },
    { name: 'pressed', behaviour: 'Same as Button.' },
    { name: 'focus', behaviour: 'Focus ring outside the edge, for keyboards only. Native uses the system’s own.' },
    { name: 'selected', behaviour: 'For on and off actions such as favourite. Action fill, announced as selected.' },
    { name: 'disabled', behaviour: 'Muted and not pressable.' },
    { name: 'selected, with its own icon', behaviour: 'With selectedIcon the icon turns into the other one, and the ground is sunken and not filled. Off, it is in muted ink.' },
  ],
  required: {
    loading: { page: 'Turn it off with disabled while it works, and show that beside it. Button does this by itself.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { page: 'Say what went wrong beside it. It only goes back to how it was.' },
  },
  keyboard: [{ keys: ['Enter', 'Space'], does: 'Presses the button, or turns it on and off.' }, { keys: ['Enter'], does: 'Follows the link, when href is set.' }, { keys: ['Tab'], does: 'Moves focus to the button.' }],
  props: [
    { name: 'icon', type: 'IconName', required: true, note: 'The symbol.' },
    { name: 'label', type: 'string', required: true, note: 'What it does. Read aloud, and shown on hover on web.' },
    { name: 'onPress', type: '() => void', note: 'What it does.' },
    { name: 'href', type: 'string', note: 'Where it goes. Use this or onPress, never both.' },
    { name: 'variant', type: "'plain' | 'filled' | 'primary'", default: "'plain'", note: 'How much it stands out.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", note: 'The visible size. The touch target never drops below the minimum.' },
    { name: 'selected', type: 'boolean', note: 'Set only for on and off actions.' },
    { name: 'disabled', type: 'boolean', default: 'false', note: 'Not available now.' },
    { name: 'selectedIcon', type: 'IconName', note: 'The icon while it is selected. icon is then the one for off.' },
  ],
  tokens: ['border.focus', 'color.action', 'color.focus', 'color.ink', 'color.inkMuted', 'color.onAction', 'color.soft', 'color.sunken', 'color.surface', 'motion.effectFast', 'motion.touch', 'radius.button', 'radius.buttonLg', 'size.controlLg', 'size.controlMd', 'size.controlSm'],
  usage: `<IconButton icon="close" label="Close" onPress={close} />`,
  examples: [
    { title: 'On and off', code: `<IconButton icon="star" label="Favourite" selected={starred} onPress={toggleStar} />` },
    { title: 'Send in a chat', code: `<IconButton icon="send" label="Send message" variant="primary" onPress={send} />` },
    { title: 'A padlock that opens and shuts', code: `<IconButton
  icon="unlock"
  selectedIcon="lock"
  selected={locked}
  label="Lock this price"
  onPress={toggleLock}
/>` },
  ],
  wrong: { code: `<Pressable onPress={close}><Text>✕</Text></Pressable>`, why: 'A character standing in for an icon, with no name, no focus ring and a target the size of the letter.', instead: `<IconButton icon="close" label="Close" onPress={close} />` },
  accessibility: ['label is required, and the types enforce it.', 'For on and off actions keep the label the same. selected carries the change.', 'Touch target is at least 44 on native and 24 on web.'],
  motion: ['The icon springs back when it is let go.', 'With selectedIcon one icon turns into the other, with the bounce of a press. With reduced motion it fades.'],
  responsive: ['Swap to a Button with a label when there is width for one.'],
  performance: ['Same as Button.'],
  notesForAI: ['If you would hesitate over what the icon means, use Button.', 'Two or three in a row at most. After that, use Menu.', 'The label is an action, Delete photo, and not the name of the picture, Bin.', 'selectedIcon is for a padlock, show and hide, sound and muted. The label stays the same in both states: Lock this price, pressed or not pressed, is what a screen reader needs.', 'A padlock locks a value or a layer. For who can see something use ShareAccess. Where it cannot be locked, turn it off and give the reason in a Tooltip.'],
};
