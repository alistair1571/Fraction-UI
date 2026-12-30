import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { AvatarGroup, Button, ButtonGroup, Card, Checkbox, CopyButton, CountBadge, ExpandableText, HoverCard, IconButton, Kbd, Link, List, ListRow, Menu, Popover, ScrollArea, SplitButton, StatusDot, Text } from '../components/index';

beforeAll(() => {
  window.PointerEvent ??= class extends MouseEvent { pointerType: string; constructor(type: string, init: PointerEventInit = {}) { super(type, init); this.pointerType = init.pointerType ?? ''; } } as never;
  globalThis.DOMRect ??= class { top; left; bottom; right; constructor(public x: number, public y: number, public width: number, public height: number) { this.top = y; this.left = x; this.bottom = y + height; this.right = x + width; } } as never;
});
const problems = vi.spyOn(console, 'error');
beforeEach(() => problems.mockClear());
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); cleanup(); expect(problems.mock.calls.map((c) => String(c[0]))).toEqual([]); vi.spyOn(console, 'error'); });
const none = () => {};
const focused = () => document.activeElement as HTMLElement;
const settle = () => act(async () => { await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); });

describe('Button that says it worked', () => {
  const at = (onPress: () => Promise<boolean | void>) => { vi.useFakeTimers(); render(<Button label="Save changes" doneLabel="Saved" onPress={onPress} />); return screen.getByRole('button'); };
  it('is busy until the promise ends, then says so for two seconds', async () => {
    let end = (_: boolean) => {};
    const press = vi.fn(() => new Promise<boolean>((done) => { end = done; }));
    const button = at(press);
    fireEvent.click(button);
    expect(button.getAttribute('aria-busy')).toBe('true');
    fireEvent.click(button);
    expect(press).toHaveBeenCalledTimes(1);
    end(true);
    await settle();
    expect([button.dataset.done, screen.getByRole('status').textContent]).toEqual(['true', 'Saved']);
    act(() => { vi.advanceTimersByTime(2000); });
    expect([button.dataset.done, screen.getByRole('status').textContent]).toEqual([undefined, '']);
    expect(screen.getByRole('button', { name: 'Save changes' })).toBe(button);
  });
  it('never claims Saved unless it was told true', async () => {
    for (const result of [undefined, false] as const) {
      const button = at(async () => result);
      fireEvent.click(button);
      await settle();
      expect([button.dataset.done, button.getAttribute('aria-busy')]).toEqual([undefined, null]);
      cleanup();
    }
  });
});

describe('Menu with right-click', () => {
  const items = [{ label: 'Download PDF', onPress: none }, { label: 'Send again', onPress: none }];
  const list = (on: boolean) => render(<Card title="Sent" inset="none"><List label="Sent"><ListRow title="Invoice 1042" trailing={<Menu label="More" about="invoice 1042" rightClick={on} items={items} />} /><ListRow title="Invoice 1041" detail={undefined} /></List></Card>);
  it('opens from anywhere on its row, and gives focus back to the dots', async () => {
    list(true);
    expect(fireEvent.contextMenu(screen.getByText('Invoice 1042'), { button: 2, clientX: 40, clientY: 50 })).toBe(false);
    expect(focused().textContent).toBe('Download PDF');
    await userEvent.keyboard('{Escape}');
    expect(focused()).toBe(screen.getByRole('button', { name: 'More, invoice 1042' }));
  });
  it('leaves the browser its own menu with Shift, on other rows, and when it is off', () => {
    const { unmount } = list(true);
    expect(fireEvent.contextMenu(screen.getByText('Invoice 1042'), { button: 2, shiftKey: true })).toBe(true);
    expect(fireEvent.contextMenu(screen.getByText('Invoice 1041'), { button: 2 })).toBe(true);
    unmount();
    list(false);
    expect(fireEvent.contextMenu(screen.getByText('Invoice 1042'), { button: 2 })).toBe(true);
    expect(screen.queryByRole('menu')).toBeNull();
  });
  it('opens when a finger holds the row, but not when it scrolls', () => {
    vi.useFakeTimers();
    list(true);
    const row = screen.getByText('Invoice 1042');
    fireEvent.pointerDown(row, { pointerType: 'touch', clientX: 10, clientY: 10 });
    fireEvent.pointerMove(row, { pointerType: 'touch', clientX: 10, clientY: 40 });
    act(() => { vi.advanceTimersByTime(600); });
    expect(screen.queryByRole('menu')).toBeNull();
    fireEvent.pointerDown(row, { pointerType: 'touch', clientX: 10, clientY: 10 });
    act(() => { vi.advanceTimersByTime(600); });
    expect(screen.getByRole('menu')).toBeTruthy();
  });
});

describe('Popover', () => {
  it('goes into the panel, and back on Escape', async () => {
    render(<Popover label="Columns" title="Columns to show"><Checkbox label="Due date" value onChange={none} /></Popover>);
    const user = userEvent.setup();
    const control = screen.getByRole('button', { name: 'Columns' });
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(control);
    expect(screen.getByRole('dialog', { name: 'Columns to show' })).toBeTruthy();
    expect(focused()).toBe(screen.getByRole('checkbox'));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(focused()).toBe(control);
  });
  it('asks with Cancel first, and closes on either answer', async () => {
    const remove = vi.fn();
    render(<Popover label="Remove" about="Ada" title="Remove Ada?" detail="Now." action={{ label: 'Remove Ada', variant: 'danger', onPress: remove }} />);
    const user = userEvent.setup();
    const control = screen.getByRole('button', { name: 'Remove, Ada' });
    await user.click(control);
    expect(focused().textContent).toBe('Cancel');
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(remove).not.toHaveBeenCalled();
    await user.click(control);
    await user.click(screen.getByRole('button', { name: 'Remove Ada' }));
    expect(remove).toHaveBeenCalledTimes(1);
    expect(focused()).toBe(control);
  });
});

describe('Joined buttons', () => {
  it('ButtonGroup sets one look and size for all', () => {
    render(<ButtonGroup label="Week" size="sm"><IconButton icon="previous" label="Earlier" onPress={none} /><Button label="This week" onPress={none} /></ButtonGroup>);
    expect(screen.getByRole('group', { name: 'Week' }).children).toHaveLength(2);
    expect(screen.getAllByRole('button').map((b) => [b.dataset.variant, b.dataset.size])).toEqual([['filled', 'sm'], ['secondary', 'sm']]);
  });
  it('SplitButton does the usual thing in one press, and the others from its list', async () => {
    const did = vi.fn();
    const ui = (loading: boolean) => <SplitButton label="Send invoice" onPress={() => did('now')} moreLabel="More ways to send" items={[{ label: 'Send tomorrow', onPress: () => did('later') }]} loading={loading} />;
    const { rerender } = render(ui(false));
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Send invoice' }));
    await user.keyboard('{ArrowDown}');
    expect(screen.queryByRole('menu')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'More ways to send' }));
    await user.click(screen.getByRole('menuitem', { name: 'Send tomorrow' }));
    expect(did.mock.calls).toEqual([['now'], ['later']]);
    rerender(ui(true));
    expect((screen.getByRole('button', { name: 'More ways to send' }) as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('CopyButton', () => {
  const clipboard = (writeText: (s: string) => Promise<void>) => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
  it('says that it worked, or that it did not, and keeps its name', async () => {
    const write = vi.fn(async () => {});
    clipboard(write);
    render(<CopyButton value="NSJ-2207" about="the reference" />);
    const button = screen.getByRole('button', { name: 'Copy the reference' });
    fireEvent.click(button);
    await settle();
    expect(write).toHaveBeenCalledWith('NSJ-2207');
    expect(screen.getByRole('status').textContent).toBe('Copied');
    clipboard(async () => { throw new Error('refused'); });
    fireEvent.click(button);
    await settle();
    expect(screen.getByRole('status').textContent).toBe('Not copied');
    expect(screen.getByRole('button', { name: 'Copy the reference' })).toBe(button);
  });
});

describe('HoverCard', () => {
  it('waits, then shows to those who point, and not to those who touch', () => {
    vi.useFakeTimers();
    const open = vi.fn();
    const { container } = render(<Text><HoverCard onOpen={open} preview="Workshop, Derby"><Link href="/ada">Ada</Link></HoverCard></Text>);
    const around = container.querySelector('.ds-hover-around')!;
    fireEvent.pointerEnter(around, { pointerType: 'touch' });
    act(() => { vi.advanceTimersByTime(900); });
    expect(open).not.toHaveBeenCalled();
    fireEvent.pointerEnter(around, { pointerType: 'mouse' });
    act(() => { vi.advanceTimersByTime(400); });
    expect(screen.queryByText('Workshop, Derby')).toBeNull();
    act(() => { vi.advanceTimersByTime(200); });
    expect(open).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Workshop, Derby').closest('[aria-hidden]')).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByText('Workshop, Derby')).toBeNull();
  });
});

describe('Small marks', () => {
  const people = ['Ada Marlow', 'Ben Ode', 'Theo Hallam', 'Ines Costa', 'Priya Nair'].map((name) => ({ name }));
  it('AvatarGroup reads as one sentence, and never spends +1 on one person', () => {
    render(<><AvatarGroup people={people} /><AvatarGroup people={people.slice(0, 4)} /><AvatarGroup people={people.slice(0, 2)} total={6} /><AvatarGroup people={people.slice(0, 1)} /></>);
    expect(screen.getAllByRole('img').map((x) => x.getAttribute('aria-label'))).toEqual(['Ada Marlow, Ben Ode, Theo Hallam and 2 others', 'Ada Marlow, Ben Ode, Theo Hallam and Ines Costa', 'Ada Marlow, Ben Ode and 4 others', 'Ada Marlow']);
  });
  it('CountBadge reads with its control, stops at 99+, and draws nothing at 0', () => {
    const on = (count: number) => <CountBadge count={count} label="unread messages"><IconButton icon="notifications" label="Inbox" onPress={none} /></CountBadge>;
    const { container, rerender } = render(on(3));
    expect(screen.getByRole('button', { name: 'Inbox, 3 unread messages' })).toBeTruthy();
    rerender(on(240));
    expect(container.querySelector('.ds-count')!.textContent).toBe('99+');
    rerender(on(0));
    expect(container.querySelector('.ds-count')).toBeNull();
    expect(screen.getByRole('button', { name: 'Inbox' })).toBeTruthy();
  });
  it('Kbd follows the computer, and is read as words', () => {
    const agent = vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Macintosh; Mac OS X');
    const face = (el: Element) => [el.querySelector('.ds-hidden')!.textContent, [...el.querySelectorAll('kbd')].map((k) => k.textContent).join(' ')];
    expect(face(render(<Kbd keys="mod+shift+k" />).container)).toEqual(['Command Shift K', '⌘ ⇧ K']);
    agent.mockReturnValue('Windows NT 10.0');
    expect(face(render(<Kbd keys="mod+k" />).container)).toEqual(['Control K', 'Ctrl K']);
    expect(face(render(<Kbd keys="g o" />).container)).toEqual(['G then O', 'G O']);
    expect(face(render(<Kbd keys="mod++" />).container)).toEqual(['Control +', 'Ctrl +']);
  });
});

describe('Long content', () => {
  const size = (scroll: number, client: number) => { vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(scroll); vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(client); };
  it('ScrollArea is a stop only when there is something to scroll', () => {
    size(100, 100);
    const { unmount } = render(<ScrollArea label="Activity">x</ScrollArea>);
    expect(screen.queryByRole('region')).toBeNull();
    unmount();
    size(500, 100);
    render(<ScrollArea label="Activity">x</ScrollArea>);
    expect(screen.getByRole('region', { name: 'Activity' }).tabIndex).toBe(0);
  });
  it('ExpandableText cuts only when three or more lines would be hidden', async () => {
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({ lineHeight: '20px' } as CSSStyleDeclaration);
    size(100, 60);
    const { container, unmount } = render(<ExpandableText about="the notes">{'One\n\n\n\nTwo'}</ExpandableText>);
    expect(container.querySelector('button')).toBeNull();
    expect(container.querySelector('p')!.dataset.cut).toBeUndefined();
    unmount();
    size(120, 60);
    const long = render(<ExpandableText about="the notes">{'One\n\n\n\nTwo'}</ExpandableText>).container;
    const button = long.querySelector('button')!;
    expect([button.getAttribute('aria-label'), long.querySelector('p')!.dataset.cut, long.querySelector('p')!.textContent]).toEqual(['Read more, the notes', 'true', 'One\n\nTwo']);
    fireEvent.click(button);
    expect([button.textContent, button.getAttribute('aria-expanded'), long.querySelector('p')!.dataset.cut]).toEqual(['Show less', 'true', undefined]);
  });
});

const all = (
  <main>
    <h1>Orders</h1>
    <Popover label="Columns" title="Columns to show"><Checkbox label="Due date" value onChange={none} /></Popover>
    <ButtonGroup label="Zoom"><IconButton icon="remove" label="Zoom out" onPress={none} /><IconButton icon="add" label="Zoom in" onPress={none} /></ButtonGroup>
    <SplitButton label="Send" onPress={none} moreLabel="More ways to send" items={[{ label: 'Later', onPress: none }]} />
    <Button label="Save" doneLabel="Saved" onPress={none} /><CopyButton value="x" about="the code" /><CopyButton look="icon" value="y" about="the link" />
    <Text>Packed by <HoverCard preview="Derby"><Link href="/ada">Ada</Link></HoverCard>. Press <Kbd keys="mod+k" />.</Text>
    <List label="Jobs"><ListRow title="Kitchen" trailing={<AvatarGroup people={[{ name: 'Ada' }, { name: 'Ben' }]} />} href="/18" /><ListRow title="Sensor" trailing={<StatusDot label="Online" tone="positive" />} /><ListRow title="To approve" trailing={<CountBadge count={4} label="to approve" />} href="/approve" /></List>
    <ScrollArea label="Activity">x</ScrollArea><ExpandableText about="the notes">Short.</ExpandableText>
  </main>
);
it('has no accessibility faults that axe can find, open or closed, and draws on a server', async () => {
  const faults = async (el: Element) => (await axe.run(el, { rules: { 'color-contrast': { enabled: false } } })).violations.map((v) => `${v.id}: ${v.nodes[0]!.html}`);
  const { container } = render(all);
  expect(await faults(container)).toEqual([]);
  await userEvent.click(screen.getByRole('button', { name: 'Columns' }));
  expect(await faults(container)).toEqual([]);
  await userEvent.click(screen.getByRole('button', { name: 'More ways to send' }));
  expect(await faults(container)).toEqual([]);
  expect(renderToString(all)).toContain('Ctrl');
});
