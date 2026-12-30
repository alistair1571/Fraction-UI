# Motion

The components bring their own movement. This page is for what they cannot do for you: how one screen gives way to the next, and the few parts you write yourself. It keeps Material Design 3's split between what fades and what moves, with vellum's own curve: away at once, then a long, soft landing.

## Choose the token by what changes

Each token is a time and a curve together: `transition: transform var(--motion-move-fast), opacity var(--motion-effect-fast)`. In React Native they are in `useTokens().motion`, where anything that moves also has a `spring`.

| What changes | Small control | Panel or list | Whole screen |
|---|---|---|---|
| Colour, edge, shadow, opacity | `effect-fast` | `effect` | `effect-slow` |
| Place, size, turn | `move-fast` | `move` | `move-slow` |
| A press, or something picked up, chosen or added | `touch` | | |
| Something coming over the page | `enter-small` | `enter` | |
| The same thing going | `leave-small` | `leave` | |

- Only `touch` bounces, and only a little. Never put it on a panel, a page or text.
- Never put a move token on a colour, or an effect token on a place.
- `var(--motion-step)` is the wait between one thing and the next in a group. Use it for six things at most.
- With reduced motion the move tokens take no time and the effect tokens stay. So give everything that moves in a short fade as well, except a sheet.

## How one screen gives way to the next

| People go | What happens | Who does it |
|---|---|---|
| To another main section (Tab Bar, Sidebar) | The old page fades out, then the new one fades in. No sliding, because sections have no side | You, below |
| A level deeper, or back | A short slide with a fade, on from the right and back from the left | The phone's own stack. On the web, below |
| Between things of the same rank (tabs, weeks, months) | They slide side by side as one strip, with no fade | `Tabs`, `Calendar`, `Schedule` |
| From a card to its own page, where that is the big moment | The card itself grows into the page | You, below. Once in a product, not in every list |
| To something over the page | It opens from its control or slides from its edge | `Menu`, `Dialog`, `Sheet`, `Toast` |
| From loading to loaded | The blocks pulse faintly, then the content fades in at the same height | `Skeleton` |

### Web

Browsers do this with view transitions. Where one cannot, the page changes at once, which is fine.

```css
/* Main sections. For separate pages add: @view-transition { navigation: auto; } */
::view-transition-old(root) { animation: page-out var(--motion-effect-fast) both; }
::view-transition-new(root) { animation: page-in var(--motion-effect) calc(var(--motion-step) * 3) both; }
@keyframes page-out { to { opacity: 0; } }
@keyframes page-in { from { opacity: 0; } }

/* A level deeper, and back. */
@media (prefers-reduced-motion: no-preference) {
  :root:active-view-transition-type(deeper, back) { --side: 1; }
  :root:active-view-transition-type(back) { --side: -1; }
  :root:active-view-transition-type(deeper, back)::view-transition-new(root) { animation: page-in var(--motion-effect) calc(var(--motion-step) * 3) both, page-slide var(--motion-enter) both; }
  @keyframes page-slide { from { transform: translateX(calc(var(--side) * var(--space-section))); } }
}

/* A card that becomes its page. Give the card and the top of the page the same view-transition-name, only while it happens. */
::view-transition-group(opened) { animation-duration: 340ms; animation-timing-function: cubic-bezier(0.2, 0.9, 0.25, 1); }
```

```ts
const go = (update: () => void, types: string[] = []) => ('startViewTransition' in document ? document.startViewTransition({ update, types }) : update());
go(() => showPage('invoices'));
go(() => showPage('invoice/42'), ['deeper']);
```

### React Native

```tsx
<Tabs screenOptions={{ animation: 'fade' }} />   // Main sections
<Stack />                                         // Deeper and back: keep what the phone does
```

## Before you call it done

- Does anything move only because the page loaded, or because someone scrolled? Take it out.
- Do two half-clear things ever sit on top of each other? Fade the old one out first.
- Do several things move in different directions? Move them together, along one line.
- Turn on reduced motion. Nothing should slide, grow or bounce, and it should still be clear what changed.
