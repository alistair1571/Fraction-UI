import type { Spec } from './types.ts';

export const promptBox: Spec = {
  name: 'PromptBox', status: 'built',
  purpose: 'Where someone writes a message, to a person or to an AI assistant.',
  useWhen: ['Under a ChatThread.', 'At the top of a page that starts with a question to an assistant.'],
  avoidWhen: [
    { when: 'It is one answer in a form.', use: 'Input' },
    { when: 'It finds things that exist.', use: 'CommandMenu' },
    { when: 'The words need headings and lists.', use: 'RichTextEditor' },
  ],
  variants: [
    { name: 'message', use: 'The default. A field and Send.' },
    { name: 'with files', use: 'With onFiles. A button, dropping and pasting.' },
    { name: 'with choices', use: 'With choice. One small Menu, such as which model or how careful.' },
    { name: 'with starters', use: 'With starters. Up to three things to ask, before the first message.' },
  ],
  states: [
    { name: 'empty', behaviour: 'One line high, with a placeholder. Send is there but quiet.' },
    { name: 'filled', behaviour: 'Grows with the words up to eight lines, then scrolls inside. Send fills with the action colour.' },
    { name: 'the answer is coming', behaviour: 'Send turns into Stop. People can go on writing the next one.' },
    { name: 'files', behaviour: 'Small tiles above the words, each with its progress and a cross. Send waits for them, and says so.' },
    { name: 'dragging a file over', behaviour: 'The whole box takes a dashed edge and says Drop to add.' },
    { name: 'a file is wrong', behaviour: 'Its tile says why: Over 10 MB. The others are not touched.' },
    { name: 'too long', behaviour: 'With limit. The count appears near the end. Past it, Send is held and the words stay.' },
    { name: 'could not send', behaviour: 'The words come back into the box. Nothing written is ever lost.' },
    { name: 'disabled', behaviour: 'Sunken, with the reason where the placeholder was.' },
  ],
  required: {
    loading: { state: 'the answer is coming' },
    empty: { state: 'empty' },
    error: { state: 'could not send' },
  },
  keyboard: [{ keys: ['Enter'], does: 'Sends it. On a phone it starts a line.' }, { keys: ['Shift', 'Enter'], does: 'Starts a line.' }, { keys: ['↑'], does: 'In an empty box, brings back the last message.' }, { keys: ['Esc'], does: 'Stops an answer.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'Read aloud: Message to Pier Studio.' },
    { name: 'value', type: 'string', required: true, note: 'The words so far. Keep them between visits.' },
    { name: 'onChange', type: '(value: string) => void', required: true, note: 'Gets the text.' },
    { name: 'onSend', type: '() => Promise<boolean | void>', required: true, note: 'The box empties at once. Return false and the words come back.' },
    { name: 'placeholder', type: 'string', note: 'What can be asked here: Ask about an invoice or a client.' },
    { name: 'answering', type: 'boolean', default: 'false', note: 'An answer is coming. Send becomes Stop.' },
    { name: 'onStop', type: '() => void', note: 'Needed with answering. Stops it at once.' },
    { name: 'files', type: '{ id: string; name: string; src?: string; progress?: number; error?: string }[]', note: 'What is added so far. progress runs from 0 to 1.' },
    { name: 'onFiles', type: '(files: PickedFile[]) => void', note: 'Turns on adding, dropping and pasting files.' },
    { name: 'onRemoveFile', type: '(id: string) => void', note: 'The cross on a tile.' },
    { name: 'accept', type: 'string[]', note: "The endings allowed: ['pdf', 'jpg']." },
    { name: 'choice', type: '{ label: string; value: string; options: { value: string; label: string; detail?: string }[]; onChange: (value: string) => void }', note: 'One choice about the answer. Leave it out if most people never change it.' },
    { name: 'mentions', type: '{ id: string; name: string; detail?: string; src?: string }[]', note: 'People who can be named with @, as on Input.' },
    { name: 'starters', type: 'string[]', note: 'Up to three things to ask. Pressing one puts it in the box to change, and does not send it.' },
    { name: 'limit', type: 'number', note: 'The most characters.' },
    { name: 'note', type: 'string', note: 'One line under it: It can be wrong. Check figures before you send them.' },
    { name: 'disabled', type: 'string', note: 'Why nobody can write here now: This conversation is closed.' },
  ],
  tokens: ['border.card', 'border.control', 'border.divider', 'border.focus', 'color.action', 'color.canvas', 'color.controlLine', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.onAction', 'color.soft', 'color.sunken', 'color.surface', 'color.tray', 'motion.effect', 'motion.effectFast', 'motion.effectSlow', 'motion.enter', 'motion.enterSmall', 'motion.leave', 'motion.leaveSmall', 'motion.move', 'motion.moveFast', 'motion.moveSlow', 'motion.touch', 'radius.button', 'radius.buttonLg', 'radius.card', 'radius.control', 'radius.sheet', 'radius.tag', 'shadow.card', 'shadow.control', 'shadow.overlay', 'size.controlLg', 'size.controlMd', 'size.controlSm', 'size.iconMd', 'size.row', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.section', 'space.tight', 'text.body', 'text.button', 'text.caption', 'text.heading', 'text.small', 'text.strong'],
  usage: `<PromptBox
  label="Message to Pier Studio"
  placeholder="Write a message"
  value={text}
  onChange={setText}
  onSend={send}
/>`,
  examples: [
    { title: 'To an assistant', code: `<PromptBox
  label="Ask about your books"
  placeholder="Ask about an invoice or a client"
  value={text}
  onChange={setText}
  onSend={ask}
  answering={answering}
  onStop={stop}
  files={files}
  onFiles={add}
  onRemoveFile={remove}
  accept={['pdf', 'csv']}
  starters={['Who has not paid?', 'What did I spend in May?']}
  note="It can be wrong. Check figures before you send them."
/>` },
  ],
  wrong: { code: `<PromptBox label="Prompt" value={text} onChange={setText} onSend={ask} disabled={answering ? 'Please wait' : undefined} />`, why: 'People are locked out while the answer comes, and have no way to stop a wrong one.', instead: `<PromptBox label="Ask about your books" value={text} onChange={setText} onSend={ask} answering={answering} onStop={stop} />` },
  accessibility: ['Enter sends and Shift with Enter starts a line. On a phone Return starts a line, and only the button sends.', 'Enter never sends while a word is being composed, as in Japanese.', 'Escape stops an answer. Up in an empty box brings back the last message to change.', 'Stop has its own name, and the change from Send is announced.', 'Files have a button. Dropping is never the only way.'],
  motion: ['The box grows line by line and never jumps.', 'Send and Stop swap inside the same button: the arrow leaves upwards as the square comes in.', 'A file tile opens from nothing, and its progress runs along the bottom edge.', 'Starters come in one after another the first time they are shown, and go when writing starts.'],
  responsive: ['As wide as the conversation. On a phone it sits on the keyboard, with 16 pixel text so the page does not zoom.', 'The choice keeps to its icon when there is little room.'],
  performance: ['Typing never redraws the conversation above it.'],
  notesForAI: ['Never disable it while an answer comes. Pass answering and onStop.', 'Save the words as they are typed, so closing the page loses nothing.', 'The placeholder says what it can really do. Never Ask me anything.', 'Starters are questions people really ask, about their own things.', 'An assistant needs a note that it can be wrong. One line, here, and not under every answer.'],
};
