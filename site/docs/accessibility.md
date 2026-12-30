# Accessibility

What the components take care of, what they leave to you, and what has not been tested yet.

## Built in

- **Real elements.** A button is a `button` and a link is a link. Dialogs use the browser's own, which keep the focus inside and give it back afterwards.
- **Names.** A control that shows only an icon must be given a label, and TypeScript stops you if it is missing.
- **Keyboard.** Everything that can be pressed can be reached. Lists, tabs, menus and calendars use the arrow keys. Each page lists its keys.
- **Focus.** Everything that can be pressed or typed in has a ring when it is reached by keyboard.
- **Colour is never the only sign.** An error has words and an icon, and a chart has labels.

## Contrast

The build stops if a pair of colours falls below these, and a brand goes through the same checks.

| What | At least |
|---|---|
| Words on what is behind them | 4.5:1 |
| Focus rings and marks that carry meaning | 3:1 |

**One exception, by choice.** The resting edge of a field is a light grey, which is under 3:1. The label, the hover, the focus ring and the error say what the edge does not, so never use the edge alone to show that something is a field.

## Movement

With reduced motion turned on, nothing slides, grows or bounces. A short fade still shows what changed. Nothing moves only because a page loaded or was scrolled.

## Touch

In an app, everything that can be pressed answers to at least 44 by 44, even where it is drawn smaller. On the web it is at least 24.

## Yours to do

- Write labels that make sense away from the screen: Delete invoice, and not Delete.
- Keep headings in order. Components let you set the level where they have a heading.
- Give every picture `alt` words, or empty ones if it is only decoration.
- Set `lang` on the `html` element.
- Try the finished screen with a keyboard, and with VoiceOver or TalkBack.

## Not tested yet

Every component is checked by script in Chrome and in tests, in light and dark. None has been tried by hand with a screen reader, in Safari, or on a real phone. A script finds only some of the faults, so test what you ship.
