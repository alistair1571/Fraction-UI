# Setting up Fraction in a project

Once per project. Needs React 19. `<skill>` is the folder that holds `SKILL.md`.

Copy the components you need first. `all` copies all of them. The script picks web or native from `package.json`; add `--platform web` or `--platform native` to choose.

```bash
node <skill>/scripts/add.mjs <project folder> Text Stack Button
```

Or do that and connect the project's agents in one go. This also writes the rules into `AGENTS.md`, points `CLAUDE.md` at them, and adds the MCP server for Claude Code and Cursor. It keeps what those files already hold. Add `--dry-run` to see it first.

```bash
node <skill>/scripts/init.mjs <project folder> Text Stack Button
```

Files go to `src/components/ds` if there is a `src` folder, otherwise `components/ds`. Fonts and the theme come with them. Keep the licence files that arrive beside the fonts and icons: the licences ask for it.

## Putting a brand on

Do this when the project has colours or fonts of its own. The components do not change: a brand only gives new values to the same token names, so every screen follows at once. Without a brand, vellum keeps its own black, sand and clay.

1. Write one JSON file, such as `brand.json`, from what the user gives you: a brand guide, a Figma file or an old site. Do not guess a brand's colours. Only `name` and `colour.main` are needed. `<skill>/assets/brand.json` is vellum's own, to copy from.

```json
{
  "name": "Harbour",
  "colour": { "main": "#0B1F4B", "accent": "#00A3A3", "tint": "#E3F2F2", "page": "#F7FAFC", "card": "#FFFFFF", "ink": "#0B1220", "line": "#DDE5EC" },
  "dark": { "main": "#DCE6FF", "page": "#070B14", "card": "#0B1220" },
  "corner": 10,
  "fonts": { "text": { "family": "Inter", "file": "Inter-Variable.woff2", "weights": { "light": 400, "regular": 500, "strong": 600 } } }
}
```

| Name | What it colours |
|---|---|
| `main` | The main button, and what is chosen |
| `accent` | Small marks, and the button that answers an Alert. Left out, it is `main` |
| `tint` | Second buttons and tags. Left out, it is a pale `main` |
| `page`, `card`, `ink`, `line` | The ground, the boxes on it, words and edges |
| `dark` | The same names for dark mode. What is left out is worked out. A `main` too dark to see there becomes near-white, unless you give a lighter shade |
| `chart` | Five colours for charts, in order |
| `corner` | Corners of cards, buttons and fields, from 0 to 24 |
| `fonts` | `text` and `headline`. `file` is a `.woff2` beside the JSON, best as one variable font. `headline` left out takes the `text` font |
| `tokens` | Any one token by its own name, when a worked-out value is not right: `{ "light": { "positive": "#0A7A3C" } }` |

2. Put it on, after `add.mjs` has run at least once:

```bash
node <skill>/scripts/brand.mjs <project folder> brand.json
```

It works out every token for light and dark, checks that everything can be read, and writes the theme, the fonts and a copy of the file into the `ds` folder. If a colour could not be read it uses the nearest shade that can, and prints which. Pass that list on to the user. If the file has a mistake it says so and writes nothing.

3. To change the brand, edit the JSON and run it again. Never edit `theme/vellum.css` or `theme/vellum.native.ts` by hand. `data-theme` stays `vellum`, and `add.mjs --update` keeps the brand.

## Web

1. Put `data-theme="vellum"` on the `html` element. Nothing is styled without it. Light and dark follow the device; add `data-mode="light"` or `data-mode="dark"` to fix one.
2. Put `DesignSystem` around the app and give it the router's push function, so links do not reload the page. `useToast` also needs it. If the app has a bar of its own fixed to the bottom, pass its height in pixels as `toastOffset`, so a toast sits above it. `TabBar` needs no offset.
3. Remove the starter styles that came with the project (Vite's `index.css`, Next's `globals.css` rules). They set fonts, colours and centring that fight vellum. Look at what is in them first: keep anything the user wrote. If you delete the file, delete its import too.

**Light, dark and auto, if people choose.** `useAppearance` sets `data-mode` and remembers it, so leave `data-mode` out of the HTML. Put this at the top of `head`, before any stylesheet, or someone who chose dark sees a white flash on every load:

```html
<script>try { const m = localStorage.getItem('ds-appearance'); if (m === 'light' || m === 'dark') document.documentElement.dataset.mode = m; } catch {}</script>
```

In Next.js, pass the same line to a `script` in `layout.tsx` with `dangerouslySetInnerHTML`, and add `suppressHydrationWarning` to `html`, since the script changes it before React starts.

**Next.js, app router.** `useRouter` needs a client component, so keep it in its own file.

```tsx
// app/providers.tsx
'use client';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { DesignSystem } from '@/components/ds';

export function Providers({ children }: { children: ReactNode }) {
  const router = useRouter();
  return <DesignSystem navigate={(href) => router.push(href)}>{children}</DesignSystem>;
}
```

```tsx
// app/layout.tsx
<html lang="en" data-theme="vellum">
  <body><Providers>{children}</Providers></body>
</html>
```

**Vite.** Put `data-theme="vellum"` in `index.html`, and `DesignSystem` around the app in `main.tsx`. With no router, leave out `navigate`, and links load the page normally.

If `@/` is not set up as an import path, use a relative path.

**Tests in jsdom.** It has no dialogs of its own, so `Dialog`, `Sheet` and others that open over the page fail with `showModal is not a function`. Put this in the test set-up file:

```ts
HTMLDialogElement.prototype.showModal ??= function () { this.open = true; };
HTMLDialogElement.prototype.close ??= function () { this.open = false; };
```

**What some components need from outside.** Only do this when one of them is used.

- `DocumentViewer` reads files with PDF.js. Install `pdfjs-dist`, copy `build/pdf.worker.min.mjs` and the folders `cmaps`, `standard_fonts` and `wasm` from it into `public/pdf`, and call this once as the app starts: `setPdfFiles({ worker: '/pdf/pdf.worker.min.mjs', folder: '/pdf/' })`. Copy them again whenever the package is updated, because the two parts must be the same version.
- `MapView` needs pictures of the map from a map company, passed as `tiles` with an address for light, one for dark, and the credit the company asks for. The user has to open that account. Limit the key to their own domain, as anyone can read it in the page. Without `tiles` it shows the addresses in words, which is a fair way to start.
- `PaymentFlow` never sees a card number. The user's payment provider supplies the fields, which go in `card`, and the wallet buttons, which go in `wallet`. Give the provider the values in `cardLook.variables`, under the names it uses, so its fields look like ours. Take the payment on the server, with a key that makes sure one press can only pay once, and let `onCheck` ask the server what happened.
- `ArticleCard` and `ProductCard` take their picture along to the next page. With `navigate` this works in browsers that can do it, and others simply open the page.

## React Native and Expo

1. Install what the script names, with `npx expo install` in an Expo project so the versions match.
2. Load the fonts under exactly these names, before the first screen shows. The Geist files come from `@expo-google-fonts/geist`; Geist Serif is copied into `components/ds/fonts`.

```tsx
import { useFonts } from 'expo-font';
import { Geist_400Regular, Geist_400Regular_Italic, Geist_500Medium, Geist_600SemiBold } from '@expo-google-fonts/geist';
import { DesignSystem, vellum } from '@/components/ds';

const [ready] = useFonts({
  Geist_400Regular, Geist_400Regular_Italic, Geist_500Medium, Geist_600SemiBold,
  GeistSerif_400Regular: require('@/components/ds/fonts/GeistSerif-Regular.ttf'),
});
if (!ready) return null;

return <DesignSystem theme={vellum} navigate={(href) => router.push(href)}>{children}</DesignSystem>;
```

3. For light and dark to follow the phone, `app.json` needs `"userInterfaceStyle": "automatic"`. Create the file if there is none, and tell the user its name and slug are placeholders. Expo treats a missing value as light. Android also needs `expo-system-ui` installed. Pass `mode="light"` or `mode="dark"` to `DesignSystem` to fix one.
4. Put `SafeAreaProvider` from `react-native-safe-area-context` around `DesignSystem`, unless Expo Router is there and does it. Give each screen its background, safe areas and scrolling, from the React Native shell in `screens.md`. vellum does not paint the screen, so without this the text disappears in dark mode.

5. If there is a tab bar, pass its height to `DesignSystem` as `toastOffset`, so a toast sits above it.
6. React Native has no clipboard of its own. Before using `CopyButton`, install `expo-clipboard`, add `import * as Clipboard from 'expo-clipboard'`, and pass `copy={Clipboard.setStringAsync}` to `DesignSystem`. Without it the button says Not copied.
7. Nor can it open files or pictures. Before using `FileDropzone` or `AvatarUpload`, install `expo-document-picker` and `expo-image-picker`, and pass `pick` to `DesignSystem`. Without it, choosing does nothing.

```tsx
import * as Documents from 'expo-document-picker';
import * as Pictures from 'expo-image-picker';
import type { Pick } from '@/components/ds';

const pick: Pick = async ({ kind, several, square }) => {
  if (kind === 'files') {
    const { assets } = await Documents.getDocumentAsync({ multiple: !!several });
    return (assets ?? []).map((f) => ({ name: f.name, uri: f.uri, ...(f.size ? { size: f.size } : {}), ...(f.mimeType ? { type: f.mimeType } : {}) }));
  }
  const { assets } = await Pictures.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: !!square, aspect: [1, 1], quality: 0.85 });
  return (assets ?? []).map((p) => ({ name: p.fileName ?? 'picture.jpg', uri: p.uri, width: p.width, height: p.height, ...(p.mimeType ? { type: p.mimeType } : {}) }));
};
```

8. For a small knock in the hand when something is picked up (`ReorderableList`, `Board`, `Schedule`, a swiped `ListRow`), install `expo-haptics`, add `import * as Haptics from 'expo-haptics'`, and pass `tap={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}` to `DesignSystem`. Without it everything works, with no knock.
9. Give every `ScrollView` that holds a form `keyboardShouldPersistTaps="handled"`. Otherwise the first press on a button only closes the keyboard.

10. For light, dark and auto to be remembered, and for `CommandMenu` to know what was used last, pass a `store`. Without it both start afresh each time the app opens. With `@react-native-async-storage/async-storage`:

```tsx
import AsyncStorage from '@react-native-async-storage/async-storage';

const store = { get: (key: string) => AsyncStorage.getItem(key), set: (key: string, value: string) => AsyncStorage.setItem(key, value) };
```

Leave `mode` off `DesignSystem`, or it wins over what people choose.

11. React Native cannot record sound. Before using `VoiceRecorder` or `VoiceNote`, install `expo-audio` and `expo-keep-awake`, and add `["expo-audio", { "microphonePermission": "Record a voice message." }]` to `plugins` in `app.json`. Pass the recorder below to `VoiceRecorder`, and its `player` to every `VoiceNote`. This was written from Expo's documentation for SDK 58, so try it on a real phone before you rely on it.

```tsx
import { useMemo } from 'react';
import { createAudioPlayer, requestRecordingPermissionsAsync, RecordingPresets, setAudioModeAsync, useAudioRecorder } from 'expo-audio';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import type { Player, Recorder } from '@/components/ds/voice-recorder/voice-recorder.props';

export const player: Player = (src, on) => {
  const sound = createAudioPlayer(src, { updateInterval: 100 });
  const listening = sound.addListener('playbackStatusUpdate', (s) => (s.didJustFinish ? on.end() : on.at(s.currentTime)));
  return { play: () => sound.play(), pause: () => sound.pause(), seek: (s) => void sound.seekTo(s), close: () => { listening.remove(); sound.remove(); } };
};

export function useRecorder(): Recorder {
  const mic = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true });
  return useMemo(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const end = async () => { clearInterval(timer); deactivateKeepAwake('voice'); await mic.stop(); await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }); };
    return {
      start: async (level) => {
        if (!(await requestRecordingPermissionsAsync()).granted) return 'denied';
        await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
        await mic.prepareToRecordAsync();
        mic.record();
        await activateKeepAwakeAsync('voice');
        // The level comes in decibels, from about -50 for a quiet room to 0.
        timer = setInterval(() => level(Math.max(0, 1 + (mic.getStatus().metering ?? -50) / 50)), 100);
        return 'on';
      },
      pause: () => mic.pause(),
      resume: () => mic.record(),
      stop: async () => { await end(); if (!mic.uri) throw new Error('Nothing was recorded'); return { name: 'recording.m4a', type: 'audio/mp4', uri: mic.uri }; },
      cancel: () => void end(),
      player,
    };
  }, [mic]);
}
```

12. Nor can it play a film. Before using `VideoPlayer`, or a film in `ProductGallery`, install `expo-video` and pass `player` a component with the props of `FilmPlayer` in `video-player.props.ts`: it plays when `playing` is true, goes to `to.seconds` whenever that object changes, and calls `onAt` several times a second. `NowPlaying` takes the sound `player` from step 11. To keep playing with the phone locked, follow Expo's own guide for background sound.
13. `DocumentViewer` cannot read a PDF in an app. The server turns each page into a picture, with its words for a screen reader, and they go in `pages`. `href` is still used for the download.
14. `navigate` is also given what a card would like to take along: `navigate(href, { picture, title })`. A router with shared elements can use it. Others leave it out.

## Tell later agents

`init.mjs` writes the rules into the project's `AGENTS.md`. They are what makes the next session use the system without being asked. If you added components without it, offer to run it now: run again, it only adds what is missing.
