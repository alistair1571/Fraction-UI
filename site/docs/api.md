# Component API and states

What every component has in common, how to read its page, and who draws loading, empty and error.

## Where the full API is

Each component has a page with every prop, state and key. Agents read the same page as Markdown, at `/docs/<name>.md`, or with `get_component`. The page is written from the component's spec, and a test fails if the two differ.

| On the page | What it settles |
|---|---|
| When to use it, and when not | Which component to use in its place |
| API reference | Every prop, with its type and what it is without one |
| Variants and States | Each one drawn, with what it does |
| Keyboard and Accessibility | What each key does, and what is read aloud |
| Notes for AI | The mistakes agents make with it |

## Props that mean the same everywhere

Learn these once. They are the same on the web and in React Native.

| Prop | What it is |
|---|---|
| `label` | The words on it, or its name for a screen reader. Not `children` |
| `onPress` | What it does. Not `onClick`, on the web too |
| `href` | Where it goes. Give this or `onPress`, never both |
| `value` and `onChange` | The value now, and a function that is given the new value itself, not an event |
| `open`, `onOpen` and `onClose` | Whether it is open, and who is told. You keep the state |
| `tone` | What it means: `positive`, `caution`, `negative` or `muted`. Never a colour |
| `size` | `sm`, `md` or `lg` |
| `level` | Which heading it is, from `h1` to `h6` |
| `loading`, `empty`, `error` | The three states below |
| `show` | A function that writes a number the way you want it read |
| `about` | What a repeated button acts on: Remove, and then Ada |

No component takes `className` or `style`. If one does not look right for the job, there is a setting for it or another component.

## A promise says how it went

Return a promise from `onPress`, and a Button shows that it is busy by itself. If the promise ends in `true`, the Button says so in the words of `doneLabel`.

```tsx
<Button
  label="Save changes"
  doneLabel="Saved"
  onPress={async () => (await save(shop)).ok}
/>
```

## Three states, and who draws them

Every screen can be waiting, have nothing in it, or go wrong. Each spec says who draws each one.

- **Built in** means the component draws it. Pass `loading`, `empty` or `error`, as its page says.
- **Yours** means that the page around it has to. Its page says with what: often Skeleton, Empty State or Alert.
- A dash means that it cannot happen there. A Kbd has nothing to load.

```tsx
<DataTable
  label="Invoices"
  noun={{ one: 'invoice', many: 'invoices' }}
  columns={columns}
  rows={rows}
  empty={<EmptyState title="No invoices yet" />}
/>
```

## Every component

{{states}}
