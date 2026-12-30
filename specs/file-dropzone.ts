import type { Spec } from './types.ts';

export const fileDropzone: Spec = {
  name: 'FileDropzone', status: 'built',
  purpose: 'Takes files, chosen or dropped, and shows how each one is getting on.',
  useWhen: ['Documents, statements and photos that a person already has.'],
  avoidWhen: [
    { when: 'It is one picture of a person or a logo.', use: 'AvatarUpload' },
    { when: 'Files are a small extra, such as in a message. A button is enough.', use: 'IconButton' },
    { when: 'The text could be typed or pasted.', use: 'Input' },
  ],
  variants: [
    { name: 'several', use: 'The default. The area stays, and files are listed below it.' },
    { name: 'one', use: 'With several off. The file takes the area’s place, with Replace.' },
  ],
  states: [
    { name: 'empty', behaviour: 'A dashed edge, a Choose files button, and what is allowed: PDF or CSV, up to 10 MB.' },
    { name: 'dragging over', behaviour: 'The edge turns solid in the ink colour and the area is shaded.' },
    { name: 'uploading', behaviour: 'A row for each file with its name, size and a thin line that fills. The cross stops it.' },
    { name: 'done', behaviour: 'The line goes, and a tick comes at the end. The cross removes it.' },
    { name: 'failed', behaviour: 'The row says why and offers Try again. The others carry on.' },
    { name: 'not allowed', behaviour: 'The file is not added. Its name and the reason show under the area: plan.heic is not a PDF or CSV.' },
    { name: 'disabled', behaviour: 'Muted, and cannot be dropped on.' },
    { name: 'a picture', behaviour: 'Its own small picture at the start of the row, from the moment it is chosen, before anything is sent.' },
    { name: 'any other file', behaviour: 'A small sheet with its ending: PDF.' },
    { name: 'sending', behaviour: 'The picture is pale and fills with its true colours from the bottom, together with the line.' },
    { name: 'pressed', behaviour: 'With href. A picture opens in a Lightbox, anything else in a new tab.' },
  ],
  required: {
    loading: { state: 'uploading' },
    empty: { state: 'empty' },
    error: { state: 'failed' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the button, then to each file’s actions.' }, { keys: ['Enter', 'Space'], does: 'Opens the file picker, or removes a file.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'What to add. Shown above.' },
    { name: 'files', type: '{ id: string; name: string; size?: number; progress?: number; error?: string; src?: string; href?: string }[]', required: true, note: 'Every file so far. progress runs from 0 to 1. Without it the file is done. src is a small picture of it. href is where it opens once it is there.' },
    { name: 'onAdd', type: '(files: PickedFile[]) => void', required: true, note: 'Only files that are allowed. Start sending them here.' },
    { name: 'onRemove', type: '(id: string) => void', required: true, note: 'Stop it if it is still going.' },
    { name: 'onRetry', type: '(id: string) => void', note: 'Try again on one that failed.' },
    { name: 'accept', type: 'string[]', required: true, note: "The endings allowed: ['pdf', 'csv']. Also written out for people." },
    { name: 'maxMb', type: 'number', default: '10', note: 'The largest size of one file.' },
    { name: 'several', type: 'boolean', default: 'true', note: 'Off when only one file makes sense.' },
    { name: 'hint', type: 'string', note: 'What happens to them: We read it and then delete it.' },
    { name: 'error', type: 'string', note: 'What is wrong with the answer as a whole, such as a missing file.' },
    { name: 'disabled', type: 'boolean', default: 'false', note: 'Not available now.' },
  ],
  tokens: ['border.control', 'border.divider', 'border.focus', 'color.action', 'color.controlLine', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.positive', 'color.sunken', 'motion.effect', 'motion.effectFast', 'motion.move', 'motion.moveFast', 'motion.touch', 'radius.card', 'radius.control', 'radius.tag', 'size.iconMd', 'space.block', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.tight', 'text.caption', 'text.micro', 'text.strong'],
  usage: `<FileDropzone
  label="Bank statements"
  hint="We read them and then delete them"
  accept={['pdf', 'csv']}
  files={files}
  onAdd={send}
  onRemove={remove}
  onRetry={sendAgain}
/>`,
  examples: [
    { title: 'One file', code: `<FileDropzone
  label="Signed contract"
  several={false}
  accept={['pdf']}
  files={contract}
  onAdd={send}
  onRemove={remove}
/>` },
    { title: 'With a small picture of each', code: `<FileDropzone
  label="Photos of the kitchen"
  files={files.map((f) => ({ ...f, src: f.preview }))}
  onAdd={send}
  onRemove={stop}
  onRetry={sendAgain}
  accept={['jpg', 'png', 'pdf']}
/>` },
  ],
  wrong: { code: `<Card title="Drag and drop your files here" onPress={openPicker} />`, why: 'It does not take a dropped file, does not say what is allowed, and says nothing after a file is picked.', instead: `<FileDropzone label="Bank statements" accept={['pdf', 'csv']} files={files} onAdd={send} onRemove={remove} />` },
  accessibility: ['The button is a real button, so dropping is never the only way.', 'The hint, limits and error are tied to it.', 'Each file is announced when it is added, done or failed, not as it moves.', 'After removing one, focus goes to the next file, or to the button.'],
  motion: ['A file over the page wakes the area. Over the area itself, it leans in to take it.', 'Rows pop in and close up. The line grows, then becomes a tick that draws itself.', 'Files that are not allowed make the area shake once, with the reason in words.', 'A picture fades in when it is ready, over the sheet that held its place.'],
  responsive: ['On phones and in an app there is nothing to drag, so it is a button and a line of text with no dashed area.', 'Long names are cut in the middle, so the ending still shows.'],
  performance: ['It never reads or sends a file itself. onAdd gives you the files.', 'Send about three at a time.'],
  notesForAI: ['React Native cannot open files by itself. Pass a pick function to DesignSystem once, as with copy. In Expo it comes from expo-document-picker.', 'Check type and size again on the server. An ending can be changed.', 'Never show a file as done before the server says so.', 'It has its own label, hint and error. Do not put it in a FormField.', 'Make the small picture on the device from the file itself. Do not wait for the server.', 'src is for looking at, so its words are the name of the file.'],
};
