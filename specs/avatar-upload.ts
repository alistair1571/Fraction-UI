import type { Spec } from './types.ts';

export const avatarUpload: Spec = {
  name: 'AvatarUpload', status: 'built',
  purpose: 'Lets someone choose, crop and remove one picture of a person or an organisation.',
  useWhen: ['A profile picture, or a company’s logo, in settings.'],
  avoidWhen: [
    { when: 'It only shows the picture.', use: 'Avatar' },
    { when: 'It takes documents, or several pictures.', use: 'FileDropzone' },
  ],
  variants: [
    { name: 'person', use: 'The default. Cropped to a circle.' },
    { name: 'organisation', use: 'A rounded square. A logo is kept whole and not cropped.' },
  ],
  states: [
    { name: 'no picture', behaviour: 'The initials, as in Avatar, with Add a picture beside them.' },
    { name: 'with a picture', behaviour: 'The picture, with Change and Remove beside it.' },
    { name: 'cropping', behaviour: 'A Dialog with the picture under a round window. Drag to move it, and a Slider makes it larger.' },
    { name: 'saving', behaviour: 'The new picture shows at once, muted, with a spinner.' },
    { name: 'failed', behaviour: 'The old picture comes back, with the reason beside it.' },
    { name: 'too small or not a picture', behaviour: 'Says so before cropping: Choose one at least 200 wide.' },
  ],
  required: {
    loading: { state: 'saving' },
    empty: { state: 'no picture' },
    error: { state: 'failed' },
  },
  keyboard: [{ keys: ['←', '→', '↑', '↓'], does: 'In the crop, moves the picture. With Shift, further.' }, { keys: ['+', '−'], does: 'Makes it larger or smaller.' }, { keys: ['Esc'], does: 'Closes the crop and changes nothing.' }],
  props: [
    { name: 'name', type: 'string', required: true, note: 'Whose picture. Gives the initials and is read aloud.' },
    { name: 'src', type: 'string', note: 'The picture there is now.' },
    { name: 'onSave', type: '(picture: PickedFile) => Promise<true | string>', required: true, note: 'Gets a square picture, 512 wide. Return true when it is saved, or what went wrong in words.' },
    { name: 'onRemove', type: '() => Promise<true | string>', note: 'Returns the same. Leave out if there must be one.' },
    { name: 'kind', type: "'person' | 'organisation'", default: "'person'", note: 'organisation keeps a logo whole.' },
    { name: 'hint', type: 'string', note: 'Who sees it.' },
  ],
  tokens: ['border.focus', 'color.focus', 'color.ink', 'color.inkMuted', 'color.negative', 'color.sunken', 'color.surface', 'radius.button', 'size.iconLg', 'space.block', 'space.group', 'space.related', 'space.tight', 'text.caption', 'text.heading', 'motion.effect', 'motion.effectFast'],
  usage: `<AvatarUpload name="Ada Marlow" src={picture} hint="Shown to your team" onSave={savePicture} onRemove={removePicture} />`,
  examples: [
    { title: 'A logo', code: `<AvatarUpload kind="organisation" name="Northside Joinery" src={logo} onSave={saveLogo} />` },
  ],
  wrong: { code: `<Avatar name="Ada Marlow" src={picture} />
<IconButton icon="edit" label="Edit" onPress={openPicker} />`, why: 'A pencil over a picture. Nobody can tell that they can remove it, and there is no crop, so faces are cut off.', instead: `<AvatarUpload name="Ada Marlow" src={picture} onSave={savePicture} onRemove={removePicture} />` },
  accessibility: ['The actions are ordinary buttons with words, named for what they change: Change picture of Ada Marlow.', 'In the crop, arrow keys move the picture and the Slider sizes it, so no dragging is needed.', 'Saved and failed are announced.'],
  motion: ['The picture follows the finger exactly. The veil thins while it moves, so people see what they are leaving out.', 'The new picture springs into place while it is saved.'],
  responsive: ['64 across, with the buttons beside it. On a very narrow screen they go below.', 'In an app, the phone’s own crop screen is used.'],
  performance: ['The picture is made smaller before it is sent, so a 12 MB photo goes as about 60 KB.', 'Where it was taken is removed from the picture.'],
  notesForAI: ['Show the picture everywhere else with Avatar.', 'On React Native it uses the same pick function as FileDropzone. In Expo it comes from expo-image-picker.', 'Never ask for a picture when signing up. Initials are fine.'],
};
