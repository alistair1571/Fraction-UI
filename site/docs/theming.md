# Theming

Put a brand on every component with one small file. Light and dark are both worked out from it.

## How it works

Components never name a colour. They ask for a job, such as `action` or `inkMuted`, and the theme says what that job looks like. A brand changes the answers, so every component follows at once and none of them needs editing.

The {{count}} names are locked. Components and projects are built on them, so a brand gives new values and never new names. [Design system](design-system.html) shows each one.

## Write a brand file

Only `name` and `colour.main` are needed. The rest is worked out from what you give.

```json
{
  "name": "Harbour",
  "colour": {
    "main": "#0B1F4B",
    "accent": "#00A3A3",
    "tint": "#E3F2F2"
  },
  "corner": 10,
  "fonts": {
    "text": {
      "family": "Inter",
      "file": "Inter-Variable.woff2",
      "weights": { "light": 400, "regular": 500, "strong": 600 }
    }
  }
}
```

| Name | What it changes |
|---|---|
| `main` | The main button, and whatever is chosen |
| `accent` | Small marks, and the button that answers an Alert. Left out, it is `main` |
| `tint` | Second buttons and tags. Left out, it is a pale `main` |
| `page`, `card`, `ink`, `line` | The ground, the boxes on it, words and edges |
| `dark` | The same names for dark mode, where you want to choose them yourself. A `main` too dark to see there becomes near-white, unless you give a lighter shade |
| `chart` | Five colours for charts, in order |
| `corner` | The corners of cards, buttons and fields, from 0 to 24 |
| `fonts` | `text` and `headline`. The file is a `.woff2` beside the brand file |
| `tokens` | Any one token by its own name, for a value you want to set exactly |

## Put it on

```bash
{{brand}} . brand.json
```

This writes the theme and fonts into `components/ds`, with a copy of the brand file. To change the brand, edit the file and run it again. The theme's own files are written for you, so do not edit those.

## Colours that cannot be read

Every pairing is checked before anything is written. If a colour is too faint for the words on it, the nearest shade that can be read is used, and the command says which one changed. Pass that list to whoever owns the brand. If the file has a mistake, nothing is written.

## Dark mode

It follows the device until someone chooses. To fix it, put `data-mode="light"` or `data-mode="dark"` on the `html` element, or let people choose for themselves with Segmented Control and `useAppearance`.

## What a brand does not change

Sizes, spacing, movement and layout stay as they are. They are what keeps everything built with the system recognisably the same.
