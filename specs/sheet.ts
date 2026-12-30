import type { Spec } from './types.ts';

export const sheet: Spec = {
  name: 'Sheet', status: 'built',
  purpose: 'Opens a short task beside the page, without leaving it.',
  useWhen: ['Editing or adding one thing while the list behind stays in view.', 'Filters or details that are too much for a Menu and too little for a page.'],
  avoidWhen: [
    { when: 'It asks one question.', use: 'Dialog' },
    { when: 'It is a list of actions.', use: 'Menu' },
    { when: 'It explains one more thing about a row. Open it in place.', use: 'Accordion' },
  ],
  variants: [
    { name: 'default', use: 'A title, what it holds, and a close button.' },
    { name: 'with a footer', use: 'One main action that stays in view while the rest scrolls.' },
  ],
  states: [
    { name: 'open', behaviour: 'From the right edge on wide screens, from the bottom on phones. A veil covers the page.' },
    { name: 'scrolled', behaviour: 'A hairline appears under the title and above the footer, only when something is hidden there.' },
    { name: 'working', behaviour: 'The footer button shows it is busy and the sheet stays open.' },
    { name: 'failed', behaviour: 'Stays open and says what went wrong just above the button.' },
    { name: 'closed', behaviour: 'Not in the page at all.' },
    { name: 'with a second over it', behaviour: 'It moves back: a little smaller, dimmed, and its edge still showing. A press outside closes only the one in front. Then it comes forward, just as it was left.' },
    { name: 'reading', behaviour: 'The record, with Edit and the rest in the top. No footer.' },
    { name: 'editing', behaviour: 'The same facts become fields in the same places. The footer rises with Save.' },
    { name: 'closing with changes', behaviour: 'The footer turns into the question: Leave without saving? with Keep editing and Leave. The sheet stays put, and leans back a little if it was dragged.' },
    { name: 'closing without changes', behaviour: 'Closes at once, as now.' },
    { name: 'saved', behaviour: 'The fields turn back into facts, and what changed is lit for a moment.' },
  ],
  required: {
    loading: { state: 'working' },
    empty: { page: 'Put an EmptyState inside it.' },
    error: { state: 'failed' },
  },
  keyboard: [{ keys: ['Esc'], does: 'Closes it, unless it is working.' }, { keys: ['Tab'], does: 'Moves through the sheet and never leaves it.' }, { keys: ['Enter'], does: 'In a field, does the action.' }],
  props: [
    { name: 'open', type: 'boolean', required: true, note: 'Shows or hides it.' },
    { name: 'onClose', type: '() => void', required: true, note: 'The close button, Escape, a press on the veil, or a drag down on a phone.' },
    { name: 'title', type: 'string', required: true, note: 'What it is for: Edit address.' },
    { name: 'children', type: 'ReactNode', required: true, note: 'The task. It gets its padding from the sheet.' },
    { name: 'action', type: '{ label: string; onPress: () => void }', note: 'The one main action, kept in view at the bottom.' },
    { name: 'loading', type: 'boolean', default: 'false', note: 'While the action runs.' },
    { name: 'error', type: 'string', note: 'What went wrong and what to do, shown by the button and read aloud.' },
    { name: 'unsaved', type: 'boolean', default: 'false', note: 'There are changes in it. Closing then asks first, in the sheet itself.' },
    { name: 'top', type: 'ReactNode', note: 'Beside the close button: one Icon Button and a Menu at most.' },
    { name: 'second', type: '{ label: string; onPress: () => void }', note: 'A quieter action beside the main one: Save as draft.' },
  ],
  tokens: ['border.card', 'border.divider', 'color.canvas', 'color.ink', 'color.line', 'color.negative', 'color.surface', 'motion.effect', 'motion.effectSlow', 'motion.enter', 'motion.leave', 'motion.moveFast', 'radius.sheet', 'shadow.overlay', 'size.controlLg', 'space.block', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.tight', 'text.small', 'text.strong'],
  usage: `<Sheet open={editing} onClose={stopEditing} title="Edit address" action={{ label: 'Save address', onPress: save }}>
  <FormField label="Street"><Input value={street} onChange={setStreet} /></FormField>
</Sheet>`,
  examples: [
    { title: 'Details, with nothing to save', code: `<Sheet open={showing} onClose={close} title="Order 2207">
  <List label="Items">
    <ListRow title="Oak shelf" detail="120 cm" value="£64.00" />
    <ListRow title="Brackets" detail="Pack of 2" value="£9.50" />
  </List>
</Sheet>` },
    { title: 'One from another', code: `<Sheet open={editing} onClose={stopEditing} title="Order 214">
  <OrderForm onAddCustomer={openCustomer} />
  <Sheet open={adding} onClose={stopAdding} title="New customer">
    <CustomerForm />
  </Sheet>
</Sheet>` },
    { title: 'A record that can be changed', code: `<Sheet
  open={open}
  onClose={close}
  title="Order 1042"
  top={<Menu label="More" items={more} />}
  unsaved={changed}
  action={{ label: 'Save', onPress: save }}
  second={{ label: 'Save as draft', onPress: keep }}
>
  <OrderFields />
</Sheet>` },
  ],
  wrong: { code: `<Sheet open title="Checkout" onClose={close}>{fourSteps}</Sheet>`, why: 'A long task in a side panel. One stray press on the veil and the work is gone.', instead: `<Sheet open={editing} onClose={stopEditing} title="Delivery note" action={{ label: 'Save note', onPress: save }}>
  <FormField label="Note"><Input value={note} onChange={setNote} /></FormField>
</Sheet>` },
  accessibility: ['A modal dialog named by its title.', 'Focus starts on the first field, or on the title if there is none. It cannot leave until the sheet closes.', 'Escape closes it. Focus returns to what opened it.', 'Dragging is never the only way to close it.'],
  motion: ['Slides in from its edge and slows into place. It speeds away in half the time, and never fades on the way.', 'In an app, a pull that is let go early springs back with the speed of the finger.', 'With reduced motion it only fades.', 'The two move as one: the second comes in as the first goes back. On a phone the first comes forward as far as the second has been pulled down.', 'The question crosses over the footer, so nothing new opens on top.', 'With reduced motion it fades.'],
  responsive: ['480 wide on the right from 600 up. Below that, full width from the bottom, as tall as what it holds, up to 90% of the screen.', 'The footer stays above the on-screen keyboard.'],
  performance: ['Nothing is drawn while it is closed.'],
  notesForAI: ['More than about five fields, or more than one step, is a page.', 'Never lose what someone typed. Keep the draft for next time it opens, or have onClose ask with a Dialog.', 'Do not put a Card inside. The sheet is already the surface. Use error when the action fails, not an Alert in the body.', 'The footer holds one action. Others, such as Delete, go at the end of the body.', 'Close it with open, and leave it in the page. It holds its content while it slides away.', 'A second Sheet goes inside the first, for a small detour that comes back with an answer, such as a new customer in the middle of an order. Never a third: the first should have been a page. A question over a Sheet is a Dialog, and that does not set the Sheet back.', 'Set unsaved only when something differs from what was saved, not when a field was touched.', 'Leaving by any road asks: the cross, Escape, the veil, a drag, and Back in the browser.', 'Do not open a Dialog for this. The sheet asks by itself.', 'Reading comes first. Open it in editing only from Edit.'],
};
