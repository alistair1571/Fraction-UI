import type { Spec } from './types.ts';

export const signInForm: Spec = {
  name: 'SignInForm', status: 'built',
  purpose: 'Signs someone in or up, with a one-time code, a password, or an account they have elsewhere.',
  useWhen: ['The sign-in or sign-up page of a site or app.'],
  avoidWhen: [
    { when: 'It asks for more than an email address and a name. Sign them in first, then ask.', use: 'FormField' },
    { when: 'It is a newsletter or a waiting list.', use: 'Input' },
    { when: 'It confirms something serious for someone already signed in.', use: 'Dialog' },
  ],
  variants: [
    { name: 'code', use: 'The default. An email address, then a six-digit code. No password to forget.' },
    { name: 'password', use: 'With onPassword. Email address and password on one screen, for password managers.' },
    { name: 'with other accounts', use: 'With accounts. Apple, Google or Microsoft above the email field.' },
    { name: 'sign up', use: 'With mode up. The same form, with other words and your terms.' },
  ],
  states: [
    { name: 'email', behaviour: 'One field and one button. The button works at once and is never muted.' },
    { name: 'sending', behaviour: 'The button shows that it is busy. The field stays filled.' },
    { name: 'code', behaviour: 'Six boxes, and where the code went, with Change. The last digit sends it by itself.' },
    { name: 'wrong code', behaviour: 'Says so under the boxes, clears them and puts the cursor in the first.' },
    { name: 'send again', behaviour: 'Counts down from 30 seconds, then offers Send a new code.' },
    { name: 'refused', behaviour: 'The reason in an Alert above the field. What was typed stays.' },
  ],
  required: {
    loading: { state: 'sending' },
    empty: { state: 'email' },
    error: { state: 'refused' },
  },
  keyboard: [{ keys: ['Enter'], does: 'Sends the email address, the password or the code.' }, { keys: ['0–9'], does: 'Fills the boxes in turn. The last digit sends it.' }, { keys: ['Backspace'], does: 'Takes back the last digit.' }, { keys: ['⌘', 'V'], does: 'Pastes the whole code at once.' }],
  props: [
    { name: 'title', type: 'string', required: true, note: 'Sign in to Northside.' },
    { name: 'mode', type: "'in' | 'up'", default: "'in'", note: 'Sets the words on the buttons, and what password managers are told.' },
    { name: 'onEmail', type: '(email: string) => Promise<true | string>', note: 'Send the code. Return true, or what went wrong in words. Needed without onPassword.' },
    { name: 'onCode', type: '(email: string, code: string) => Promise<true | string>', note: 'Check the code. Return true, or what went wrong in words.' },
    { name: 'onPassword', type: '(email: string, password: string) => Promise<true | string>', note: 'Use a password in place of a code. Returns the same.' },
    { name: 'forgotHref', type: 'string', note: 'Where to go with a forgotten password. Always give it with onPassword.' },
    { name: 'accounts', type: "{ name: 'Apple' | 'Google' | 'Microsoft'; onPress: () => void }[]", note: 'Other ways in. Apple requires its own in an iPhone app that offers any other.' },
    { name: 'terms', type: 'ReactNode', note: 'With mode up. One sentence with links, under the button.' },
    { name: 'other', type: '{ label: string; link: string; href: string }', note: 'The way to the other form: New here? Create an account.' },
  ],
  tokens: ['border.control', 'border.divider', 'border.focus', 'color.action', 'color.controlLine', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.positive', 'color.sunken', 'color.surface', 'radius.buttonLg', 'radius.control', 'radius.tag', 'size.controlLg', 'size.controlSm', 'space.block', 'space.group', 'space.inset', 'space.related', 'space.tight', 'text.body', 'text.button', 'text.caption', 'text.heading', 'motion.effectFast', 'motion.enter', 'motion.enterSmall', 'motion.moveFast', 'motion.touch'],
  usage: `<SignInForm
  title="Sign in to Northside"
  onEmail={sendCode}
  onCode={checkCode}
  accounts={[{ name: 'Google', onPress: withGoogle }]}
  other={{ label: 'New here?', link: 'Create an account', href: '/join' }}
/>`,
  examples: [
    { title: 'With a password', code: `<SignInForm title="Sign in to Northside" onPassword={signIn} forgotHref="/forgot" />` },
    { title: 'Signing up', code: `<SignInForm
  mode="up"
  title="Create your account"
  onEmail={sendCode}
  onCode={checkCode}
  terms={
    <Text kind="caption">
      By joining you agree to our <Link href="/terms">terms</Link>.
    </Text>
  }
/>` },
  ],
  wrong: { code: `<Card title="Welcome back!">
  <Input placeholder="Email" value={email} onChange={setEmail} />
  <Input placeholder="Password" value={password} onChange={setPassword} />
  <Button label="Login" disabled={!valid} onPress={login} />
</Card>`, why: 'No labels, a password that shows as it is typed, a button that is muted without saying why, and nothing for a wrong password.', instead: `<SignInForm title="Sign in to Northside" onPassword={signIn} forgotHref="/forgot" />` },
  accessibility: ['A real form, so Enter sends it and password managers can fill it.', 'The six boxes are one field to a screen reader, and take a pasted or suggested code whole.', 'Moving to the code is announced, and focus goes there.', 'Errors are tied to their field and take focus.'],
  motion: ['The email step fades and slides away to the left before the code comes from the right, and the other way on going back.', 'A ring travels from box to box and each digit pops in. A wrong code shakes once. A right one turns the boxes positive, one after another.'],
  responsive: ['One column, 360 wide at most, on the page itself and not in a floating card.', 'On a phone the keyboard suits each step, and the code is offered from the message.'],
  performance: ['No other library. The logos of other accounts are small drawings inside it.'],
  notesForAI: ['Say the same thing whether or not the email address has an account: If you have an account, a code is on its way. Otherwise strangers can find out who is a customer.', 'Limit tries on the server. This only draws the form.', 'The words are Sign in and Sign out. Never Login or Welcome back.', 'Do not ask for a password twice. The field can show what was typed.'],
};
