# A control vellum does not have

Use this only when no built component does the job.

- **One file per control** in `components/pending/`, named after what it is, such as `file-picker.tsx`. Screens import it like any other component.
- **Start from the platform's own control** (`<input type="range">`, `<table>`, a React Native package the project already uses), because its keyboard use and screen reader support come free. Keep them, with a label and a focus ring you can see.
- **Build it out of vellum where you can**: `Text`, `Icon`, `Button` and `Stack` inside it, and tokens for the rest. Token names follow the catalogue: `--color-…`, `--space-…`, `--radius-…`, `--size-…`, `--border-…`, and `--text-<kind>` for a whole font setting. All are listed in `components/ds/theme/vellum.css`. On native, use `useTokens()`.
- **Name props the way vellum does**: `label`, `value`, `onChange`, `onPress`, `tone`, `disabled`.
- **Inside `FormField`**, read `FieldContext` from `components/ds/form-field/field-context`. It holds the id, description and error that tie the label to the control.
- **Allow the native element** for the check script with a reason on the line above it: `/* ds-ignore: vellum has no file picker */`.

## Swapping an old stand-in

A project may have a stand-in for a component that has since been built, such as Alert or Dialog. Add the real one with `add.mjs`, change the imports, delete the file in `components/pending/`, and check the props: they were a guess, and the catalogue has the real ones.
