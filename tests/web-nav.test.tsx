import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { places, rangeOf } from '../components/pagination/pagination.props';
import { ago, parted } from '../components/notification-list/notification-list.props';
import { AnnouncementBar, Breadcrumb, Button, CookieConsent, ErrorPage, FilterToolbar, Menu, NotificationList, PageHeader, Pagination, Popover, SegmentedControl, Stepper, TabBar, TableOfContents, useAppearance } from '../components/index';

beforeAll(() => {
  window.PointerEvent ??= class extends MouseEvent { pointerId = 1; } as never;
  window.CSS ??= {} as never;
  window.CSS.escape ??= (x: string) => x.replace(/[^\w-]/g, '\\$&');
  document.hasFocus = () => true;
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
});
const problems = vi.spyOn(console, 'error');
beforeEach(() => { localStorage.clear(); delete document.documentElement.dataset.mode; });
afterEach(() => { vi.useRealTimers(); cleanup(); const calls = problems.mock.calls.map((c) => String(c[0])); problems.mockClear(); expect(calls).toEqual([]); });
function Held<T>({ start, children }: { start: T; children: (v: T, set: (v: T) => void) => ReactNode }) { const [v, set] = useState(start); return children(v, set); }
const none = () => {};
const yes = async () => true as const;
const button = (name: string | RegExp) => screen.getByRole('button', { name });

const crumbs = [{ label: 'Files', href: '/files' }, { label: 'Accounts', href: '/a' }, { label: '2026', href: '/b' }, { label: 'Bank', href: '/c' }];
const steps = [{ label: 'Your home' }, { label: 'Day and time', detail: 'Choose two' }, { label: 'Check' }];
const filters = [{ id: 'status', label: 'Status', options: [{ value: 'late', label: 'Late', count: 3 }, { value: 'sent', label: 'Sent', count: 9 }] }, { id: 'paid', label: 'Payment', one: true, options: [{ value: 'yes', label: 'Paid' }, { value: 'no', label: 'Waiting' }] }];
const kinds = [{ id: 'visits', label: 'Counting visits', detail: 'Shows us which pages are used.' }, { id: 'adverts', label: 'Adverts', detail: 'Lets us show our adverts elsewhere.' }];
const jobs = [{ id: 'name', label: 'Add a name', done: true }, { id: 'bank', label: 'Add bank details', done: false, detail: 'Shown on invoices.', action: { label: 'Add them', onPress: none } }, { id: 'logo', label: 'Add a logo', done: false, action: { label: 'Choose one', onPress: none } }];
const plan = { title: 'See who opened it', plan: 'Team', price: '£24 a month', action: { label: 'See the plan', href: '/plan' } };
const tabs = [{ value: 'today', label: 'Today', icon: 'home' as const }, { value: 'mail', label: 'Messages', icon: 'mail' as const, count: 3, countLabel: 'unread messages' }];
const groups = [{ items: [{ label: 'Today', href: '/' }, { label: 'Orders', href: '/orders', count: 4 }, { label: 'People', href: '/people', items: [{ label: 'Everyone', href: '/people/all' }] }] }, { label: 'Workshop', items: [{ label: 'Stock', href: '/stock' }] }];
const commands = [{ label: 'Do', items: [{ id: 'order', label: 'New order', onPress: none }] }, { label: 'Go to', items: [{ id: 'invoices', label: 'Invoices', also: ['bills'], onPress: none }, { id: 'orders', label: 'Orders', href: '/orders' }] }];
const minutes = (n: number) => new Date(Date.now() - n * 60000).toISOString();
const news = [{ id: 'a', title: 'Pier Studio paid', at: minutes(0), onPress: none }, { id: 'b', title: 'Ben asked to join', at: minutes(0), actions: [{ label: 'Accept', onPress: yes }, { label: 'Refuse', onPress: yes }] }, { id: 'c', title: 'Theo added photos', at: minutes(60 * 24 * 20), read: true }];
const items = [{ id: 'before', label: 'Before we arrive' }, { id: 'day', label: 'On the day', under: [{ id: 'parking', label: 'Parking' }] }];

const each: Record<string, ReactNode> = {
  Breadcrumb: <Breadcrumb items={crumbs} current="March" />,
  Pagination: <Pagination page={7} total={312} noun="invoices" onChange={none} href={(n) => `/?page=${n}`} />,
  More: <Pagination look="more" page={1} total={86} noun="photos" onChange={none} />,
  Stepper: <Stepper label="Book" steps={[steps[0]!, { ...steps[1]!, problem: 'No day chosen' }, steps[2]!]} current={2} onStep={none} />,
  Down: <Stepper label="Order" direction="down" steps={steps} current={1} />,
  TableOfContents: <TableOfContents items={items} />,
  FilterToolbar: <FilterToolbar label="Orders" searchFor="Order number" filters={filters} sorts={[{ value: 'new', label: 'Newest first' }, { value: 'big', label: 'Largest first' }]} value={{ search: '', on: { status: ['late'] } }} onChange={none} results="3 orders" />,
  AnnouncementBar: <AnnouncementBar trial={{ left: 9, total: 14 }} text="Your work stays safe." action={{ label: 'Choose a plan', href: '/plans' }} onClose={none} />,
  CookieConsent: <CookieConsent open allowed={['visits']} kinds={kinds} policyHref="/cookies" onChoose={none} />,
        TabBar: <TabBar items={tabs} value="today" onChange={none} />,
    PageHeader: <PageHeader title="Mill Lane" detail="6 visits left" crumbs={crumbs.slice(0, 1)} actions={<Button label="Book" onPress={none} />} stays />,
    NotificationList: <NotificationList items={news} onRead={none} waiting={2} onShow={none} settingsHref="/settings" />,
  ErrorPage: <ErrorPage kind="broken" reference="7F2-K9" other={{ label: 'Contact us', href: '/contact' }} />,
  Bell: <Popover label="Notifications" icon="notifications" count={{ count: 2, label: 'new' }}><p>Text</p></Popover>,
};

describe('Breadcrumb', () => {
  it('folds the middle, and opens it in place', async () => {
    render(<Breadcrumb items={crumbs} current="March" />);
    expect(screen.queryByRole('link', { name: 'Accounts' })).toBeNull();
    await userEvent.click(button('Show 2 more levels'));
    expect(screen.getByRole('link', { name: 'Accounts' })).toBeTruthy();
    expect(screen.getByText('March').closest('[aria-current]')!.getAttribute('aria-current')).toBe('page');
  });
  it('cuts a long name in the middle, and says all of it', () => {
    const long = 'Minutes of the meeting with the planning office, 4 March';
    render(<Breadcrumb items={crumbs.slice(0, 1)} current={long} />);
    expect(screen.getByText(long).className).toBe('ds-hidden');
    expect(screen.getByTitle(long).textContent).toContain('…');
  });
});

describe('Pagination', () => {
  it('shows seven places at most, with gaps', () => {
    expect(places(1, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(places(2, 13)).toEqual([1, 2, 3, 4, 5, [6, 12], 13]);
    expect(places(7, 13)).toEqual([1, [2, 5], 6, 7, 8, [9, 12], 13]);
    expect(places(12, 13)).toEqual([1, [2, 8], 9, 10, 11, 12, 13]);
    expect(rangeOf(13, 312, 25)).toEqual([301, 312]);
  });
  it('shows the new page at once, and is busy until it arrives', async () => {
    let arrive = none;
    render(<Held start={2}>{(page, set) => <Pagination page={page} total={312} noun="invoices" onChange={(to) => new Promise<void>((done) => { arrive = () => { set(to); done(); }; })} />}</Held>);
    await userEvent.click(button('Page 3'));
    expect(button('Page 3').getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('navigation').getAttribute('aria-busy')).toBe('true');
    await act(async () => arrive());
    expect(screen.getByRole('navigation').getAttribute('aria-busy')).toBeNull();
    expect(screen.getByRole('status').textContent).toBe('Page 3. 51 to 75 of 312 invoices');
  });
  it('goes back to the old page when the new one does not arrive', async () => {
    render(<Pagination page={2} total={312} noun="invoices" onChange={() => Promise.reject(new Error('Offline'))} />);
    await userEvent.click(button('Page 3'));
    await waitFor(() => expect(button('Page 2').getAttribute('aria-current')).toBe('page'));
  });
  it('takes any page in the gap, and no other', async () => {
    const go = vi.fn();
    render(<Pagination page={2} total={312} noun="invoices" onChange={go} />);
    await userEvent.click(button(/Pages 6 to 12/));
    const field = within(screen.getByRole('dialog')).getByRole('textbox');
    await userEvent.type(field, '40{Enter}');
    expect(go).not.toHaveBeenCalled();
    await userEvent.clear(field); await userEvent.type(field, '9{Enter}');
    expect(go).toHaveBeenCalledWith(9);
  });
  it('keeps real links, and says only the count for one page', () => {
    const { unmount } = render(<Pagination page={2} total={312} noun="invoices" onChange={none} href={(n) => `/?page=${n}`} />);
    expect(screen.getByRole('link', { name: 'Page 3' }).getAttribute('href')).toBe('/?page=3');
    unmount();
    render(<Pagination page={1} total={18} noun="invoices" onChange={none} />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('18 invoices')).toBeTruthy();
  });
});

describe('Stepper', () => {
  it('goes back to a step that is done, and never forward', async () => {
    const go = vi.fn();
    render(<Stepper label="Book" steps={steps} current={1} onStep={go} />);
    const list = screen.getByRole('list');
    expect(within(list).getAllByRole('button')).toHaveLength(1);
    await userEvent.click(within(list).getByRole('button'));
    expect(go).toHaveBeenCalledWith(0);
    expect(within(list).getAllByRole('listitem')[1]!.getAttribute('aria-current')).toBe('step');
  });
  it('says where people are when it changes, and not before', () => {
    const { rerender } = render(<Stepper label="Book" steps={steps} current={0} />);
    expect(screen.getByRole('status').textContent).toBe('');
    rerender(<Stepper label="Book" steps={steps} current={1} />);
    expect(screen.getByRole('status').textContent).toBe('Step 2 of 3, Day and time');
  });
});

describe('FilterToolbar', () => {
  const Orders = ({ told }: { told?: (v: unknown) => void }) => <Held start={{ search: '', on: {} } as Parameters<typeof FilterToolbar>[0]['value']}>{(v, set) => <FilterToolbar label="Orders" searchFor="Order number" filters={filters} value={v} onChange={(x) => { told?.(x); set(x); }} results="12 orders" />}</Held>;
  it('takes several from one filter and one from another', async () => {
    const told = vi.fn();
    render(<Orders told={told} />);
    await userEvent.click(screen.getByRole('combobox', { name: 'Status' }));
    await userEvent.keyboard('{Enter}{ArrowDown}{Enter}{Escape}');
    expect(told).toHaveBeenLastCalledWith({ search: '', on: { status: ['late', 'sent'] } });
    expect(screen.getByRole('combobox', { name: 'Status, 2 on' })).toBeTruthy();
    await userEvent.click(screen.getByRole('combobox', { name: 'Payment' }));
    await userEvent.keyboard('{Enter}');
    expect(screen.queryByRole('listbox')).toBeNull();
    await userEvent.click(button('Remove Late'));
    expect(told).toHaveBeenLastCalledWith({ search: '', on: { status: ['sent'], paid: ['yes'] } });
    await userEvent.click(button('Clear all'));
    expect(told).toHaveBeenLastCalledWith({ search: '', on: {} });
  });
  it('waits for a pause in the typing', async () => {
    const told = vi.fn();
    render(<Orders told={told} />);
    await userEvent.type(screen.getByRole('searchbox'), 'pier');
    expect(told).not.toHaveBeenCalled();
    await waitFor(() => expect(told).toHaveBeenCalledTimes(1));
    expect(told).toHaveBeenCalledWith({ search: 'pier', on: {} });
  });
  it('does the same in the sheet', async () => {
    const told = vi.fn();
    render(<Orders told={told} />);
    await userEvent.click(button('Filters'));
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('checkbox', { name: /Late/ }));
    expect(told).toHaveBeenLastCalledWith({ search: '', on: { status: ['late'] } });
  });
});

describe('AnnouncementBar', () => {
  it('cannot be closed in the last three days', () => {
    const { rerender } = render(<AnnouncementBar trial={{ left: 9, total: 14 }} text="Safe." onClose={none} />);
    expect(button('Close')).toBeTruthy();
    rerender(<AnnouncementBar trial={{ left: 1, total: 14 }} text="Safe." onClose={none} />);
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
    expect(screen.getByRole('region').textContent).toContain('1 day left.');
  });
});

describe('CookieConsent', () => {
  const Ask = ({ told, allowed }: { told: (x: string[]) => void; allowed?: string[] }) => <CookieConsent open kinds={kinds} policyHref="/cookies" onChoose={told} {...(allowed ? { allowed } : {})} />;
  it('refuses all or accepts all, and does not take focus', async () => {
    const told = vi.fn();
    render(<Ask told={told} />);
    expect(document.activeElement).toBe(document.body);
    await userEvent.click(button('Refuse'));
    expect(told).toHaveBeenLastCalledWith([]);
    await userEvent.click(button('Accept'));
    expect(told).toHaveBeenLastCalledWith(['visits', 'adverts']);
  });
  it('starts with every kind off, and saves what was chosen', async () => {
    const told = vi.fn();
    render(<Ask told={told} />);
    await userEvent.click(button('Choose'));
    const each = screen.getAllByRole('switch');
    expect(document.activeElement).toBe(each[0]);
    expect(each.every((x) => x.getAttribute('aria-checked') === 'false' || !(x as HTMLInputElement).checked)).toBe(true);
    await userEvent.click(screen.getByRole('switch', { name: 'Counting visits' }));
    await userEvent.click(button('Save choices'));
    expect(told).toHaveBeenLastCalledWith(['visits']);
  });
});




describe('TabBar', () => {
  it('says the count, and tells of a press on the one that is open', async () => {
    const go = vi.fn();
    render(<TabBar items={tabs} value="today" onChange={go} />);
    expect(button(/^Messages ?, 3 unread messages$/)).toBeTruthy();
    await userEvent.click(button('Today'));
    expect(go).toHaveBeenCalledWith('today');
  });
});


describe('PageHeader', () => {
  it('has one h1, and holds its place while it loads', () => {
    const { rerender } = render(<PageHeader title="" />);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    rerender(<PageHeader title="Mill Lane" stays actions={<Button label="Book" onPress={none} />} />);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'Mill Lane' })).toBeTruthy();
  });
});


describe('NotificationList', () => {
  it('says how long ago as people do', () => {
    const now = new Date(2030, 2, 6, 14, 0);
    const at = (...x: [number, number, number, number, number]) => ago(new Date(...x).toISOString(), now);
    expect(at(2030, 2, 6, 13, 59)).toBe('1 minute ago');
    expect(at(2030, 2, 6, 11, 0)).toBe('3 hours ago');
    expect(at(2030, 2, 5, 23, 50)).toBe('Yesterday, 23:50');
    expect(at(2030, 2, 3, 9, 5)).toBe('Sunday, 09:05');
    expect(at(2029, 11, 24, 9, 5)).toBe('24 December 2029');
    expect(parted(news, new Date()).map((x) => [x.name, x.items.length])).toEqual([['Today', 2], ['Earlier', 1]]);
  });
  it('is read when it is opened, or all at once', async () => {
    const read = vi.fn();
    render(<NotificationList items={news} onRead={read} />);
    await userEvent.click(button(/Pier Studio paid/));
    expect(read).toHaveBeenLastCalledWith(['a']);
    await userEvent.click(button('Mark all as read'));
    expect(read).toHaveBeenLastCalledWith(['a', 'b']);
  });
  it('turns the buttons into the answer', async () => {
    const read = vi.fn();
    render(<NotificationList items={news} onRead={read} />);
    await userEvent.click(button(/^Accept/));
    await waitFor(() => expect(screen.getByText('Accepted')).toBeTruthy(), { timeout: 3000 });
    expect(screen.queryByRole('button', { name: /^Refuse/ })).toBeNull();
    expect(read).toHaveBeenLastCalledWith(['b']);
  });
  it('waits to be asked before new ones move the list', async () => {
    const show = vi.fn();
    render(<NotificationList items={news} onRead={none} waiting={2} onShow={show} />);
    await userEvent.click(button('2 new'));
    expect(show).toHaveBeenCalledTimes(1);
  });
});

describe('ErrorPage', () => {
  it('says when trying again did not help, and names the browser tab', async () => {
    const was = document.title;
    const { unmount } = render(<ErrorPage kind="broken" action={{ label: 'Try again', onPress: async () => false }} />);
    expect(document.title).toBe('This page is not working');
    await userEvent.click(button('Try again'));
    await waitFor(() => expect(screen.getByText(/Still not working at \d\d:\d\d/)).toBeTruthy());
    unmount();
    expect(document.title).toBe(was);
  });
  it('comes back by itself when there is a connection', async () => {
    vi.useFakeTimers();
    const again = vi.fn().mockResolvedValue(true);
    render(<ErrorPage kind="offline" action={{ label: 'Try again', onPress: again }} />);
    act(() => { window.dispatchEvent(new Event('online')); });
    expect(screen.getByRole('heading', { name: 'Back online' })).toBeTruthy();
    await act(async () => { await vi.advanceTimersByTimeAsync(1500); });
    expect(again).toHaveBeenCalledTimes(1);
  });
});

describe('Menu, Popover and SegmentedControl', () => {
  it('changes team, with a tick on the one in use', async () => {
    const go = vi.fn();
    render(<Menu label="Change team" person={{ name: 'Northside' }} items={[{ label: 'Northside', chosen: true, onPress: none }, { label: 'Pier Studio', chosen: false, onPress: go }]} />);
    await userEvent.click(button(/Change team, Northside/));
    expect(screen.getByRole('menuitemradio', { name: 'Northside' }).getAttribute('aria-checked')).toBe('true');
    await userEvent.click(screen.getByRole('menuitemradio', { name: 'Pier Studio' }));
    await waitFor(() => expect(go).toHaveBeenCalledTimes(1));
  });
  it('gives more than eight choices a field', async () => {
    const go = vi.fn();
    render(<Menu label="Change team" person={{ name: 'Team 1' }} items={Array.from({ length: 10 }, (_, i) => ({ label: `Team ${i + 1}`, chosen: !i, onPress: () => go(i + 1) }))} />);
    await userEvent.click(button(/Change team/));
    await userEvent.type(await screen.findByRole('combobox'), 'team 9{Enter}');
    await waitFor(() => expect(go).toHaveBeenCalledWith(9));
  });
  it('says how many are new on a bell', () => {
    render(<Popover label="Notifications" icon="notifications" count={{ count: 2, label: 'new' }}><p>Text</p></Popover>);
    expect(button(/Notifications.*2 new/)).toBeTruthy();
  });
  it('sets light and dark for the page, and remembers it', async () => {
    const Looks = () => { const [look, set] = useAppearance(); return <SegmentedControl label="Appearance" value={look} onChange={set} options={['auto', 'light', 'dark'].map((value) => ({ value, label: value }))} />; };
    render(<Looks />);
    await userEvent.click(screen.getByRole('radio', { name: 'dark' }));
    expect([document.documentElement.dataset.mode, localStorage.getItem('ds-appearance')]).toEqual(['dark', 'dark']);
    await userEvent.click(screen.getByRole('radio', { name: 'auto' }));
    expect([document.documentElement.dataset.mode, localStorage.getItem('ds-appearance')]).toEqual([undefined, null]);
  });
});
