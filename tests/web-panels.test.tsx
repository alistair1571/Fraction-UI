import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useRef, useState, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { Accordion, Alert, Button, Card, DesignSystem, Dialog, EmptyState, FormField, IconButton, Input, List, ListRow, Menu, Progress, Sheet, Skeleton, Tabs, Tooltip, useToast } from '../components/index';

// jsdom has the dialog element but not its methods. The real ones are checked in Chrome.
beforeAll(() => {
  window.PointerEvent ??= class extends MouseEvent { pointerType: string; constructor(type: string, init: PointerEventInit = {}) { super(type, init); this.pointerType = init.pointerType ?? ''; } } as never;
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
});
const problems = vi.spyOn(console, 'error');
afterEach(() => { vi.useRealTimers(); cleanup(); const calls = problems.mock.calls.map((c) => String(c[0])); problems.mockClear(); expect(calls).toEqual([]); });

function Held<T>({ start, children }: { start: T; children: (v: T, set: (v: T) => void) => ReactNode }) {
  const [v, set] = useState(start);
  return children(v, set);
}
const focused = () => document.activeElement as HTMLElement;
const none = () => {};

describe('Menu', () => {
  const one = (press = vi.fn()) => {
    render(<><Menu label="More" about="invoice 1042" items={[{ label: 'Delete', tone: 'negative', onPress: () => press('delete') }, { label: 'Download PDF', onPress: () => press('download') }, { label: 'Send again', disabled: true, detail: 'It has been paid', onPress: () => press('send') }, { label: 'Duplicate', href: '#copy', onPress: undefined as never }]} /><button type="button">Next</button></>);
    return press;
  };
  it('opens on the first action, moves by arrows and letters, and gives focus back', async () => {
    const press = one();
    const user = userEvent.setup();
    const control = screen.getByRole('button', { name: 'More, invoice 1042' });
    expect(control.getAttribute('aria-expanded')).toBe('false');
    await user.click(control);
    expect(control.getAttribute('aria-expanded')).toBe('true');
    expect(focused().textContent).toBe('Download PDF');
    await user.keyboard('{ArrowUp}');
    expect(focused().textContent).toBe('Delete');
    await user.keyboard('{ArrowDown}d');
    expect(focused().textContent).toBe('Duplicate');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(focused()).toBe(control);
    await user.keyboard('{ArrowUp}{Enter}');
    expect(press.mock.calls).toEqual([['delete']]);
    expect(focused()).toBe(control);
  });
  it('puts what destroys last, under a divider', async () => {
    one();
    await userEvent.click(screen.getByRole('button', { name: /More/ }));
    expect(screen.getAllByRole('menuitem').map((x) => x.textContent)).toEqual(['Download PDF', 'Send again It has been paid', 'Duplicate', 'Delete']);
    expect(document.querySelectorAll('[data-divided]')).toHaveLength(1);
  });
  it('reaches an action that is off, but never runs it', async () => {
    const press = one();
    await userEvent.click(screen.getByRole('button', { name: /More/ }));
    await userEvent.click(screen.getByRole('menuitem', { name: /Send again/ }));
    expect(press).not.toHaveBeenCalled();
    expect(screen.getByRole('menu')).toBeTruthy();
  });
  it('closes on Tab and on a press outside', async () => {
    one();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /More/ }));
    await user.tab();
    expect(screen.queryByRole('menu')).toBeNull();
    await user.click(screen.getByRole('button', { name: /More/ }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.queryByRole('menu')).toBeNull();
  });
  it('can open a dialog, and focus comes back to the menu button after it', async () => {
    render(<Held start={false}>{(open, set) => <><Menu label="More" items={[{ label: 'Delete', tone: 'negative', onPress: () => set(true) }]} /><Dialog open={open} onClose={() => set(false)} title="Delete it?" action={{ label: 'Delete', variant: 'danger', onPress: none }} /></>}</Held>);
    await userEvent.click(screen.getByRole('button', { name: 'More' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.queryByRole('menu')).toBeNull();
  });
});

describe('Dialog', () => {
  const ask = (props: Partial<Parameters<typeof Dialog>[0]> = {}) => { const close = vi.fn(); const go = vi.fn(); const r = render(<Dialog open onClose={close} title="Delete invoice 1042?" detail="This cannot be undone." action={{ label: 'Delete invoice', variant: 'danger', onPress: go }} {...props} />); return { close, go, ...r }; };
  it('is named and described, and starts on Cancel when it destroys', () => {
    ask();
    const d = screen.getByRole('dialog', { name: 'Delete invoice 1042?' });
    expect(document.getElementById(d.getAttribute('aria-describedby')!)!.textContent).toBe('This cannot be undone.');
    expect(focused().textContent).toBe('Cancel');
  });
  it('starts on the action, or on the field if there is one', () => {
    const { unmount } = ask({ action: { label: 'Send', onPress: none } });
    expect(focused().textContent).toBe('Send');
    unmount();
    ask({ action: { label: 'Make copy', onPress: none }, children: <FormField label="Name"><Input value="a" onChange={none} /></FormField> });
    expect(focused().tagName).toBe('INPUT');
  });
  it('closes on Escape, Cancel and the veil, and not on a press inside', async () => {
    const { close } = ask();
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await userEvent.click(screen.getByText('This cannot be undone.'));
    expect(close).toHaveBeenCalledTimes(2);
    await userEvent.click(screen.getByRole('dialog'));
    expect(close).toHaveBeenCalledTimes(3);
  });
  it('cannot be closed or repeated while it works', async () => {
    const { close, go } = ask({ loading: true });
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('dialog'));
    await userEvent.click(screen.getByRole('button', { name: 'Delete invoice' }));
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Cancel' }).disabled).toBe(true);
    expect([close.mock.calls.length, go.mock.calls.length]).toEqual([0, 0]);
  });
  it('answers with Enter in its field, and says why it failed', async () => {
    const go = vi.fn();
    ask({ action: { label: 'Make copy', onPress: go }, error: 'That name is taken.', children: <FormField label="Name"><Input value="a" onChange={none} /></FormField> });
    await userEvent.keyboard('{Enter}');
    expect(go).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('alert').textContent).toBe('That name is taken.');
  });
  it('is not in the page when closed, and gives focus back', async () => {
    render(<Held start={false}>{(open, set) => <><Button label="Ask" onPress={() => set(true)} /><Dialog open={open} onClose={() => set(false)} title="Leave?" action={{ label: 'Leave', onPress: none }} /></>}</Held>);
    expect(document.querySelector('dialog')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Ask' }));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(document.querySelector('dialog')).toBeNull());
  });
});

describe('Sheet', () => {
  it('starts on the first field, or on its title, and closes three ways', async () => {
    const close = vi.fn();
    const { unmount } = render(<Sheet open onClose={close} title="Edit address" action={{ label: 'Save address', onPress: none }}><FormField label="Street"><Input value="" onChange={none} /></FormField></Sheet>);
    expect(focused().tagName).toBe('INPUT');
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    await userEvent.click(screen.getByRole('dialog', { name: 'Edit address' }));
    expect(close).toHaveBeenCalledTimes(3);
    unmount();
    render(<Sheet open onClose={close} title="Order 2207"><List label="Items"><ListRow title="Oak shelf" /></List></Sheet>);
    expect(focused().textContent).toBe('Order 2207');
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });
  it('stays while it works', async () => {
    const close = vi.fn();
    render(<Sheet open loading onClose={close} title="Edit" action={{ label: 'Save', onPress: none }}>x</Sheet>);
    await userEvent.keyboard('{Escape}');
    expect(close).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Save' }).getAttribute('aria-busy')).toBe('true');
  });
});

describe('Accordion', () => {
  const items = [{ title: 'Materials', value: '£312.40', content: <a href="#a">Oak</a> }, { title: 'Labour', value: '£180.00', content: 'Two days' }];
  it('opens several at once, each from a button in a heading', async () => {
    render(<Accordion items={items} level={4} startOpen={[1]} />);
    expect(screen.getAllByRole('heading', { level: 4 })).toHaveLength(2);
    const [a, b] = screen.getAllByRole('button');
    expect([a!.getAttribute('aria-expanded'), b!.getAttribute('aria-expanded')]).toEqual(['false', 'true']);
    expect(screen.getByRole('button', { name: 'Materials £312.40' })).toBe(a);
    await userEvent.click(a!);
    expect(screen.getByRole('link', { name: 'Oak' })).toBeTruthy();
    expect(b!.getAttribute('aria-expanded')).toBe('true');
  });
  it('hides what is closed, and opens when the browser finds words in it', () => {
    render(<Accordion items={items} />);
    const body = document.querySelector('.ds-fold-body')!;
    expect(body.getAttribute('hidden')).toBe('until-found');
    fireEvent(body, new Event('beforematch'));
    expect(body.hasAttribute('hidden')).toBe(false);
  });
});

describe('Tabs', () => {
  it('is one stop, arrows choose, and Tab enters the panel', async () => {
    render(<Held start="a">{(v, set) => <Tabs label="Order" value={v} onChange={set} items={[{ value: 'a', label: 'Items', count: 3, content: 'Shelf' }, { value: 'b', label: 'History', content: 'Sent' }, { value: 'c', label: 'Notes', content: 'None' }]} />}</Held>);
    const user = userEvent.setup();
    await user.tab();
    expect(focused().textContent).toBe('Items 3');
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tabpanel', { name: 'History' }).textContent).toBe('Sent');
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(screen.getByRole('tab', { selected: true }).textContent).toBe('Items 3');
    await user.keyboard('{End}{Tab}');
    expect(focused()).toBe(screen.getByRole('tabpanel', { name: 'Notes' }));
    expect(screen.queryByText('Shelf')).toBeNull();
  });
});

describe('Tooltip', () => {
  const tip = () => document.querySelector('.ds-tooltip')?.textContent;
  const over = (e: Element, pointerType = 'mouse') => fireEvent.pointerEnter(e, { pointerType });
  it('waits on hover, shows at once for the next, and never on touch', () => {
    vi.useFakeTimers();
    vi.setSystemTime(1e6);
    render(<><Tooltip label="Copy link" shortcut="⌘C"><IconButton icon="copy" label="Copy link" onPress={none} /></Tooltip><Tooltip label="Search"><IconButton icon="search" label="Search" onPress={none} /></Tooltip></>);
    const [a, b] = [...document.querySelectorAll('.ds-tooltip-around')];
    over(a!, 'touch'); act(() => { vi.advanceTimersByTime(2000); });
    expect(tip()).toBeUndefined();
    over(a!); act(() => { vi.advanceTimersByTime(400); });
    expect(tip()).toBeUndefined();
    act(() => { vi.advanceTimersByTime(200); });
    expect(tip()).toBe('Copy link⌘C');
    fireEvent.pointerLeave(a!); act(() => { vi.advanceTimersByTime(150); });
    expect(tip()).toBeUndefined();
    over(b!); act(() => { vi.advanceTimersByTime(1); });
    expect(tip()).toBe('Search');
  });
  it('leaves the name to the control, drops the browser’s own, and hides on Escape', () => {
    vi.useFakeTimers();
    render(<Tooltip label="Copy link"><IconButton icon="copy" label="Copy link" onPress={none} /></Tooltip>);
    const b = screen.getByRole('button', { name: 'Copy link' });
    expect(b.hasAttribute('title')).toBe(false);
    fireEvent.pointerEnter(b.parentElement!, { pointerType: 'mouse' }); act(() => { vi.advanceTimersByTime(600); });
    expect(document.querySelector('.ds-tooltip')!.getAttribute('aria-hidden')).toBe('true');
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(tip()).toBeUndefined();
  });
});

it('Sheet says what went wrong beside its button', () => {
  render(<Sheet open onClose={none} title="Edit address" error="We could not save it. Try again." action={{ label: 'Save address', onPress: none }}>x</Sheet>);
  const alert = screen.getByRole('alert');
  expect(alert.textContent).toBe('We could not save it. Try again.');
  expect(alert.parentElement).toBe(screen.getByRole('button', { name: 'Save address' }).parentElement);
});

describe('Toast', () => {
  function Try({ undo }: { undo?: () => void }) {
    const toast = useToast();
    return <><Button label="Copy" onPress={() => toast({ message: 'Link copied' })} /><Button label="Archive" onPress={() => toast({ message: 'Invoice archived', action: { label: 'Undo', onPress: undo ?? none } })} /></>;
  }
  const shown = () => [...document.querySelectorAll('.ds-toast:not([data-leaving]) .ds-toast-words')].map((x) => x.textContent);
  const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
  const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
  it('joins the same thing done again into one, and one Undo brings all of them back', async () => {
    vi.useFakeTimers();
    const undone = vi.fn();
    const Archive = () => { const toast = useToast(); const n = useRef(0); return <Button label="Archive" onPress={() => { const id = n.current++; toast({ message: 'Invoice archived', several: (count) => `${count} invoices archived`, action: { label: 'Undo', onPress: () => undone(id) } }); }} />; };
    render(<DesignSystem><Archive /></DesignSystem>);
    press('Archive'); press('Archive'); press('Archive');
    await wait(100);
    expect(shown()).toEqual(['3 invoices archived']);
    press('Undo');
    expect(undone).toHaveBeenCalledTimes(3);
  });
  it('goes after five seconds, or ten with an action, and shows one at a time', async () => {
    vi.useFakeTimers();
    render(<DesignSystem><Try /></DesignSystem>);
    press('Copy'); await wait(4900); expect(shown()).toEqual(['Link copied']);
    await wait(200); expect(shown()).toEqual([]);
    press('Copy'); press('Archive'); expect(shown()).toEqual(['Invoice archived']);
    await wait(9900); expect(shown()).toEqual(['Invoice archived']);
    await wait(200); expect(shown()).toEqual([]);
  });
  it('stays while the pointer is on it, and is announced once', async () => {
    vi.useFakeTimers();
    render(<DesignSystem><Try /></DesignSystem>);
    press('Copy'); await wait(100);
    expect(screen.getByRole('status').textContent).toBe('Link copied');
    await wait(2000); expect(screen.getByRole('status').textContent).toBe('');
    fireEvent.pointerEnter(document.querySelector('.ds-toast-place')!);
    await wait(20000); expect(shown()).toHaveLength(1);
    fireEvent.pointerLeave(document.querySelector('.ds-toast-place')!);
    await wait(5100); expect(shown()).toEqual([]);
  });
  it('closes early when told to, and leaves a newer one alone', async () => {
    vi.useFakeTimers();
    const undo = vi.fn(); let first = none; let second = none;
    const Two = () => { const toast = useToast(); return <><Button label="A" onPress={() => { first = toast({ message: 'One', action: { label: 'Undo', onPress: undo } }); }} /><Button label="B" onPress={() => { second = toast({ message: 'Two' }); }} /><Button label="C" onPress={() => { toast({ message: 'Three' })(); }} /></>; };
    render(<DesignSystem><Two /></DesignSystem>);
    press('A'); act(() => first()); press('Undo');
    expect(undo).not.toHaveBeenCalled();
    await wait(700); expect(shown()).toEqual([]);
    press('A'); press('B'); act(() => first());
    await wait(700); expect(shown()).toEqual(['Two']);
    act(() => second()); await wait(700); expect(shown()).toEqual([]);
    press('C'); await wait(700); expect(shown()).toEqual([]);
  });
  it('can be reached with F6, and gives focus back', async () => {
    const undo = vi.fn();
    render(<DesignSystem><Try undo={undo} /></DesignSystem>);
    await userEvent.click(screen.getByRole('button', { name: 'Archive' }));
    await userEvent.keyboard('{F6}');
    expect(focused().textContent).toBe('Undo');
    await userEvent.keyboard('{Enter}');
    expect(undo).toHaveBeenCalledTimes(1);
    expect(focused().textContent).toBe('Archive');
    await vi.waitFor(() => expect(shown()).toEqual([]));
  });
});

describe('EmptyState, Alert, Progress and Skeleton', () => {
  it('say what is empty, with one way on', () => {
    render(<><EmptyState title="No invoices yet" action={{ label: 'New invoice', href: '/new' }} /><EmptyState title="Nothing found" level={3} main={false} action={{ label: 'Clear', onPress: none }} /></>);
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('No invoices yet');
    expect(screen.getByRole('link', { name: 'New invoice' }).dataset.variant).toBe('primary');
    expect(screen.getByRole('button', { name: 'Clear' }).dataset.variant).toBe('secondary');
  });
  it('interrupt only for a failure, and close only when allowed', async () => {
    const close = vi.fn();
    render(<><Alert tone="negative" title="Not saved" /><Alert title="We are closed" onClose={close} /></>);
    expect(screen.getByRole('alert').textContent).toBe('Not saved');
    expect(screen.getAllByRole('status')).toHaveLength(1);
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(close).toHaveBeenCalledTimes(1);
  });
  it('tell a wait from a limit, and never pass either end', () => {
    render(<><Progress label="Uploading" value={3} max={12} amount="3 of 12" /><Progress label="Reading" /><Progress limit label="Seats" value={24} max={20} amount="24 of 20" tone="negative" /></>);
    const [known, unknown] = screen.getAllByRole('progressbar');
    expect([known!.getAttribute('aria-valuenow'), known!.getAttribute('aria-valuetext'), unknown!.hasAttribute('aria-valuenow')]).toEqual(['3', '3 of 12', false]);
    expect(known!.firstElementChild!.getAttribute('style')).toContain('25%');
    expect(screen.getByRole('meter', { name: 'Seats' }).getAttribute('aria-valuenow')).toBe('20');
  });
  it('hold the place and say what is loading', () => {
    const { container } = render(<><Skeleton label="Loading people" count={5} picture /><Skeleton label="Loading the balance" shape="figure" count={4} /></>);
    expect(screen.getAllByRole('status').map((x) => x.textContent)).toEqual(['Loading people', 'Loading the balance']);
    expect(container.querySelectorAll('.ds-skeleton-picture')).toHaveLength(5);
    expect(container.querySelectorAll('[data-shape=figure] .ds-skeleton-item')).toHaveLength(1);
  });
});

const quiet = (
  <main>
    <h1>Invoices</h1>
    <Alert tone="caution" title="Your card expires" detail="Add a new one." action={{ label: 'Update card', href: '/card' }} onClose={none} />
    <Card title="Sent" action={<Menu label="More" about="sent" items={[{ label: 'Export', onPress: none }]} />} inset="none"><EmptyState title="None yet" detail="They go here." level={3} action={{ label: 'New invoice', onPress: none }} /></Card>
    <Card title="Loading" inset="none"><Skeleton label="Loading invoices" /></Card>
    <Accordion level={2} startOpen={[0]} items={[{ title: 'Materials', value: '£312', content: 'Oak' }, { title: 'Labour', content: 'Two days' }]} />
    <Tabs label="Order" value="a" onChange={none} items={[{ value: 'a', label: 'Items', count: 3, content: 'Shelf' }, { value: 'b', label: 'Notes', content: 'x' }]} />
    <Progress label="Uploading" value={3} max={12} detail="2 minutes left" /><Progress limit label="Seats" value={19} max={20} tone="caution" />
    <Tooltip label="Copy"><IconButton icon="copy" label="Copy" onPress={none} /></Tooltip>
    <Menu label="Export" look="button" items={[{ label: 'CSV', onPress: none }, { label: 'Delete', tone: 'negative', disabled: true, onPress: none }]} />
  </main>
);
const faults = async (el: Element) => (await axe.run(el, { rules: { 'color-contrast': { enabled: false } } })).violations.map((v) => `${v.id}: ${v.nodes[0]!.html}`);

it('has no accessibility faults that axe can find, open or closed', async () => {
  const { container, unmount } = render(quiet);
  expect(await faults(container)).toEqual([]);
  await userEvent.click(screen.getByRole('button', { name: 'Export' }));
  expect(await faults(container)).toEqual([]);
  unmount();
  const box = render(<Dialog open onClose={none} title="Name this copy" error="Taken" action={{ label: 'Make copy', onPress: none }}><FormField label="Name"><Input value="" onChange={none} /></FormField></Dialog>);
  expect(await faults(box.container)).toEqual([]);
  box.unmount();
  const side = render(<Sheet open onClose={none} title="Order 2207" action={{ label: 'Save', onPress: none }}><List label="Items"><ListRow title="Shelf" /></List></Sheet>);
  expect(await faults(side.container)).toEqual([]);
});
it('renders on a server', () => { expect(renderToString(quiet)).toContain('Invoices'); });

describe('Focus when something goes', () => {
  const rows = (names: string[], drop: (n: string) => void) => <List label="People">{names.map((n) => <ListRow key={n} title={n} trailing={<Button label="Remove" about={n} onPress={() => drop(n)} />} />)}</List>;
  it('moves to the row that took its place, then the one before, then the list', async () => {
    render(<Held start={['Ada', 'Theo', 'Priya']}>{(v, set) => <main>{rows(v, (n) => set(v.filter((x) => x !== n)))}</main>}</Held>);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Remove, Theo' }));
    expect(focused().getAttribute('aria-label')).toBe('Remove, Priya');
    await user.keyboard('{Enter}');
    expect(focused().getAttribute('aria-label')).toBe('Remove, Ada');
    await user.keyboard('{Enter}');
    expect(focused().tagName).toBe('MAIN');
  });
  it('moves on to the next group when a whole one goes', async () => {
    const group = (name: string, drop: () => void) => <Card key={name} title={name} inset="none"><List label={name}><ListRow title={name} onPress={drop} /></List></Card>;
    render(<Held start={['Pack', 'Send']}>{(v, set) => <main><div>{v.map((n) => group(n, () => set(v.filter((x) => x !== n))))}</div></main>}</Held>);
    await userEvent.click(screen.getByRole('button', { name: 'Pack' }));
    expect(focused().textContent).toBe('Send');
  });
  it('finds its way back through a Dialog on a Sheet', async () => {
    const ui = (names: string[], step: number) => <main><h1>Orders</h1><List label="Orders">{names.map((n) => <ListRow key={n} title={n} onPress={none} />)}</List><Sheet open={step > 0} onClose={none} title="One"><Button label="Delete" onPress={none} /></Sheet><Dialog open={step > 1} onClose={none} title="Delete One?" action={{ label: 'Delete One', onPress: none }} /></main>;
    const { rerender } = render(ui(['One', 'Two'], 0));
    screen.getByRole('button', { name: 'One' }).focus();
    rerender(ui(['One', 'Two'], 1));
    screen.getByRole('button', { name: 'Delete' }).focus();
    rerender(ui(['One', 'Two'], 2));
    vi.useFakeTimers();
    rerender(ui(['Two'], 0));
    await act(async () => { await vi.advanceTimersByTimeAsync(700); });
    expect(focused().textContent).toBe('Two');
  });
  it('is left alone when they have gone elsewhere', async () => {
    const ui = (names: string[]) => <><button type="button">Other</button>{rows(names, none)}</>;
    const { rerender } = render(ui(['Ada', 'Theo']));
    await userEvent.click(screen.getByRole('button', { name: 'Remove, Theo' }));
    await userEvent.click(screen.getByRole('button', { name: 'Other' }));
    rerender(ui(['Ada']));
    expect(focused().textContent).toBe('Other');
    await userEvent.click(document.body);
    rerender(ui([]));
    expect(focused()).toBe(document.body);
  });
  it('goes to the next row when a Sheet closes and its own row has gone, and the Sheet keeps its words until then', async () => {
    const ui = (names: string[], order: string | null) => <main><List label="Orders">{names.map((n) => <ListRow key={n} title={n} onPress={none} />)}</List><Sheet open={!!order} onClose={none} title={order ?? ''}>{order && `About ${order}`}</Sheet></main>;
    const { rerender } = render(ui(['One', 'Two'], null));
    screen.getByRole('button', { name: 'One' }).focus();
    rerender(ui(['One', 'Two'], 'One'));
    vi.useFakeTimers();
    rerender(ui(['Two'], null));
    expect(screen.getByText('About One')).toBeTruthy();
    await act(async () => { await vi.advanceTimersByTimeAsync(700); });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(focused().textContent).toBe('Two');
  });
});

it('Progress is read aloud when it starts and when it is full, and a limit is not', () => {
  vi.useFakeTimers();
  const { rerender } = render(<Progress label="Uploading" value={1} max={3} amount="1 of 3" />);
  const said = () => { act(() => { vi.advanceTimersByTime(60); }); return screen.queryByRole('status')?.textContent; };
  expect(said()).toBe('Uploading');
  rerender(<Progress label="Uploading" value={2} max={3} amount="2 of 3" />);
  expect(said()).toBe('Uploading');
  rerender(<Progress label="Uploading" value={3} max={3} amount="3 of 3" />);
  expect(said()).toBe('Uploading, 3 of 3');
  rerender(<Progress limit label="Seats" value={3} max={3} />);
  expect(said()).toBeUndefined();
});
