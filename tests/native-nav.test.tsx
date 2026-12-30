import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState, type ReactNode } from 'react';
import { Text as NativeText } from 'react-native';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AnnouncementBar, Breadcrumb, Button, DesignSystem, ErrorPage, FilterToolbar, Menu, NotificationList, PageHeader, Pagination, Popover, SegmentedControl, Stepper, TabBar, useAppearance } from '../components/index.native';
import { vellum } from '../dist/vellum.native';

const problems = vi.spyOn(console, 'error');
afterEach(() => { vi.useRealTimers(); cleanup(); const own = problems.mock.calls.map((c) => String(c[0])).filter((x) => /needs a|Pass (pick|copy)|same key|Put DesignSystem/.test(x)); problems.mockClear(); expect(own).toEqual([]); });
function Held<T>({ start, children }: { start: T; children: (v: T, set: (v: T) => void) => ReactNode }) { const [v, set] = useState(start); return children(v, set); }
const none = () => {};
const yes = async () => true as const;
const show = (ui: ReactNode, more: object = {}) => render(<DesignSystem theme={vellum} mode="light" {...more}>{ui}</DesignSystem>);
const by = (name: string | RegExp) => screen.getByRole('button', { name });
const press = (name: string | RegExp) => fireEvent.click(by(name));

const steps = [{ label: 'Your home' }, { label: 'Day and time' }, { label: 'Check' }];
const filters = [{ id: 'status', label: 'Status', options: [{ value: 'late', label: 'Late' }, { value: 'sent', label: 'Sent' }] }];
const news = [{ id: 'a', title: 'Pier Studio paid', at: new Date().toISOString(), onPress: none }, { id: 'b', title: 'Ben asked to join', at: new Date().toISOString(), actions: [{ label: 'Accept', onPress: yes }, { label: 'Refuse', onPress: yes }] }];

describe('finding the way', () => {
  it('goes back one level', () => {
    const navigate = vi.fn();
    show(<Breadcrumb items={[{ label: 'Projects', href: '/projects' }, { label: 'Mill Lane', href: '/mill' }]} current="Invoice" />, { navigate });
    fireEvent.click(screen.getByLabelText('Back to Mill Lane'));
    expect(navigate).toHaveBeenCalledWith('/mill');
  });
  it('turns pages, and adds more', () => {
    const go = vi.fn();
    show(<><Pagination page={2} total={312} noun="invoices" onChange={go} /><Pagination look="more" page={1} total={30} noun="photos" onChange={go} /></>);
    expect(screen.getByLabelText('Page 2 of 13')).toBeTruthy();
    press('Next');
    expect(go).toHaveBeenLastCalledWith(3);
    press('Show 5 more');
    expect(go).toHaveBeenLastCalledWith(2);
  });
  it('goes back to a step that is done', () => {
    const go = vi.fn();
    show(<Stepper label="Book" direction="down" steps={steps} current={1} onStep={go} />);
    fireEvent.click(screen.getByLabelText(/Step 1 of 3/));
    fireEvent.click(screen.getByLabelText(/Step 3 of 3/));
    expect(go.mock.calls).toEqual([[0]]);
  });
  it('changes section, and says the count', () => {
    const go = vi.fn();
    show(<TabBar value="today" onChange={go} items={[{ value: 'today', label: 'Today', icon: 'home' }, { value: 'mail', label: 'Messages', icon: 'mail', count: 3, countLabel: 'unread messages' }]} />);
    fireEvent.click(screen.getByLabelText('Messages, 3 unread messages'));
    expect(go).toHaveBeenCalledWith('mail');
  });
  it('draws a header, and a place for one that loads', () => {
    const { unmount } = show(<PageHeader title="Mill Lane" detail="6 visits left" crumbs={[{ label: 'Projects', href: '/p' }]} actions={<Button label="Book" onPress={none} />} />);
    expect(screen.getByRole('heading', { name: 'Mill Lane' })).toBeTruthy();
    expect(by('Book')).toBeTruthy();
    unmount();
    show(<PageHeader title="" />);
    expect(screen.getByLabelText('Loading')).toBeTruthy();
  });
  });

describe('telling people things', () => {
  it('filters in a sheet', () => {
    show(<Held start={{ search: '', on: {} } as Parameters<typeof FilterToolbar>[0]['value']}>{(v, set) => <><FilterToolbar label="Orders" filters={filters} value={v} onChange={set} results="12 orders" /><output>{JSON.stringify(v.on)}</output></>}</Held>);
    press('Filters');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Late' }));
    expect(document.querySelector('output')!.textContent).toBe('{"status":["late"]}');
    expect(by('Filters, 1 on')).toBeTruthy();
  });
  it('keeps the last days of a trial in view', () => {
    const { unmount } = show(<AnnouncementBar trial={{ left: 9, total: 14 }} text="Safe." onClose={none} />);
    expect(by('Close')).toBeTruthy();
    unmount();
    show(<AnnouncementBar trial={{ left: 2, total: 14 }} text="Safe." onClose={none} />);
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
  });
      it('is read when it is opened, and turns buttons into the answer', async () => {
    const read = vi.fn();
    show(<NotificationList items={news} onRead={read} />);
    fireEvent.click(screen.getByLabelText(/Pier Studio paid/));
    expect(read).toHaveBeenLastCalledWith(['a']);
    press(/^Accept/);
    await waitFor(() => expect(screen.getByLabelText('Accepted')).toBeTruthy(), { timeout: 3000 });
    press('Mark all as read');
    expect(read).toHaveBeenLastCalledWith(['a', 'b']);
  });
  it('says when trying again did not help', async () => {
    show(<ErrorPage kind="broken" action={{ label: 'Try again', onPress: async () => false }} />);
    press('Try again');
    await waitFor(() => expect(screen.getByText(/Still not working at/)).toBeTruthy());
  });
});

describe('what changed', () => {
  it('opens a person’s menu, and a long list with a field', async () => {
    const go = vi.fn();
    show(<Menu label="Change team" person={{ name: 'Team 1' }} items={Array.from({ length: 10 }, (_, i) => ({ label: `Team ${i + 1}`, chosen: !i, onPress: () => go(i + 1) }))} />);
    press('Change team, Team 1');
    fireEvent.change(await screen.findByRole('textbox'), { target: { value: 'team 9' } });
    fireEvent.click(screen.getByText('Team 9'));
    await waitFor(() => expect(go).toHaveBeenCalledWith(9));
  });
  it('says how many are new on a bell', () => {
    show(<Popover label="Notifications" icon="notifications" count={{ count: 2, label: 'new' }}><NativeText>Text</NativeText></Popover>);
    expect(by(/Notifications.*2 new/)).toBeTruthy();
  });
  it('sets light and dark, and keeps it in the store', async () => {
    const kept = new Map([['ds-appearance', 'light']]);
    const store = { get: async (k: string) => kept.get(k) ?? null, set: async (k: string, v: string) => { kept.set(k, v); } };
    const Looks = () => { const [look, set] = useAppearance(); return <><SegmentedControl label="Appearance" value={look} onChange={set} options={['auto', 'light', 'dark'].map((value) => ({ value, label: value }))} /><output>{look}</output></>; };
    render(<DesignSystem theme={vellum} store={store}><Looks /></DesignSystem>);
    await waitFor(() => expect(document.querySelector('output')!.textContent).toBe('light'));
    fireEvent.click(screen.getByRole('radio', { name: 'dark' }));
    await act(async () => {});
    expect([document.querySelector('output')!.textContent, kept.get('ds-appearance')]).toEqual(['dark', 'dark']);
  });
});
