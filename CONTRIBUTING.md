# Contributing to Fraction

Thank you for helping. Small fixes can go straight to a pull request. For anything that changes how a component looks or behaves, open an issue first.

## Set up

You need Node 23.6 or later. Some tests open Chrome.

```bash
npm install
npm test
```

| Command | What it does |
|---|---|
| `npm run check` | Checks contrast, token names, and that every example uses real props |
| `npm run build` | Runs the check, then writes `docs/`, `catalogue.md` and `dist/` |
| `npm run types` | Checks types for the scripts, the web and React Native |
| `npm test` | All of the above, then every test |

## Fix something

1. Make the change in `components/`, `specs/`, `tokens/`, `skill/` or `site/`. Never edit `docs/`, `catalogue.md`, `preview.html` or `dist/`: they are made from the rest.
2. If the fault could come back, add a test.
3. Run `npm test`, and commit the files it regenerates.
4. If people would notice the change, add it to the top of `site/changelog.ts`.

## Propose a component

Spec first, then review, then code. A component whose spec is not agreed will not be merged.

1. Look in [catalogue.md](catalogue.md). Many names are a setting on something that is already here.
2. Open a component request. Say what a person is trying to do, and why nothing here does it.
3. Once agreed, write the spec in `specs/`, in the shape of the others.
4. After the spec is reviewed, build it for the web and React Native with the same props.

## What we hold to

- There is one style. Pull requests that add another will be closed.
- Components use token names only, never a hex value or a pixel size.
- Every token pair can be read, in light and dark.
- It works with a keyboard, a screen reader, a finger and reduced motion.
- Loading, empty and error each have an owner, written in the spec.
- Nothing is copied from another library unless its licence allows it and its notice comes with it.
- Words are plain English, in sentence case.

This repository holds what is free. Faults in a Pro component are welcome as issues, and are mended on our side.

By taking part you agree to the [code of conduct](CODE_OF_CONDUCT.md). What you contribute is under the [MIT licence](LICENSE).
