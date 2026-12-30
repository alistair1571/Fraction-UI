import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { sentenceOf } from '../components/filter-toolbar/rules';
import { BarChart, DesignSystem, Dialog, EmptyState, FileDropzone, FilterToolbar, FormField, InlineEdit, Input, LineChart, NotificationList, Sheet, Switch, } from '../components/index';

window.matchMedia = ((query: string) => {
  const under = Number(/max-width: ([\d.]+)/.exec(query)?.[1] ?? 0);
  return { media: query, get matches() { return !!under && window.innerWidth <= under; }, addEventListener: (_: string, tell: () => void) => window.addEventListener('resize', tell), removeEventListener: (_: string, tell: () => void) => window.removeEventListener('resize', tell) };
}) as never;
const wide = (n: number) => { Object.defineProperty(window, 'innerWidth', { value: n, configurable: true }); window.dispatchEvent(new Event('resize')); };
beforeAll(() => {
  window.PointerEvent ??= class extends MouseEvent { pointerId = 1; } as never;
  window.CSS ??= {} as never;
  window.CSS.escape ??= (x: string) => x.replace(/[^\w-]/g, '\\$&');
  document.hasFocus = () => true;
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
  Object.assign(navigator, { clipboard: { writeText: vi.fn(async () => {}) } });
});
const problems = vi.spyOn(console, 'error');
afterEach(() => { vi.useRealTimers(); cleanup(); localStorage.clear(); const calls = problems.mock.calls.map((c) => String(c[0])).filter((x) => !/Not implemented/.test(x)); problems.mockClear(); expect(calls).toEqual([]); });
const show = (ui: ReactNode) => render(<DesignSystem theme="vellum">{ui}</DesignSystem>);
const none = () => {};
const yes = async () => true as const;
const by = (name: string | RegExp) => screen.getByRole('button', { name });
const ago = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString();
const inDays = (n: number) => new Date(Date.now() + n * 86400000).toISOString();
const day = 1440;

const people = [{ id: 'tom', name: 'Tom Elliot', email: 'tom@marlow.example', role: 'manager', seen: ago(1) }, { id: 'asha', name: 'Asha Rao', email: 'asha@marlow.example', role: 'owner', me: true }, { id: 'ada', name: 'Ada Mirren', email: 'ada@marlow.example', role: 'member', seen: ago(3 * day) }];
const invited = [{ id: 'jon', email: 'jon@marlow.example', role: 'member', at: ago(3 * day) }, { id: 'sam', email: 'sam@bright.example', role: 'member', at: ago(40 * day), ended: true }];
const roles = [{ value: 'member', label: 'Member', detail: 'Works on orders' }, { value: 'manager', label: 'Manager', detail: 'Also changes prices' }, { value: 'owner', label: 'Owner', detail: 'Also pays the bill', owner: true }];
const pounds = (n: number) => `£${n.toFixed(2)}`;
const plans = [{ id: 'solo', name: 'Solo', for: 'One person', monthly: 9, yearly: 90, has: ['Orders'] }, { id: 'studio', name: 'Studio', for: 'A small team', monthly: 24, yearly: 240, has: ['Shared calendar'] }];
const sums = async () => ({ today: 14.2, then: 24, from: '2027-04-01' });
const keys = [{ id: 'web', name: 'Website orders', start: 'mrl_8f', end: 'q2Lk', may: 'write', by: 'Asha', made: ago(200 * day), used: { at: ago(4), from: 'Leeds' } }, { id: 'sun', name: 'Sunday report', start: 'mrl_3c', end: 'Vn7a', may: 'read', by: 'Tom', made: ago(85 * day), used: { at: ago(6 * day) }, ends: inDays(5) }, { id: 'till', name: 'Old till', start: 'mrl_a1', end: '0pQe', may: 'write', made: ago(400 * day), used: { at: ago(212 * day) } }, { id: 'gone', name: 'Trial', start: 'mrl_00', end: 'aaaa', may: 'read', made: ago(500 * day), stopped: '2026-03-02' }];
const may = [{ value: 'read', label: 'Read', detail: 'Look at orders' }, { value: 'write', label: 'Read and change', detail: 'Also make orders' }];
const mail = [{ id: 'a', title: 'Tom Hartley', detail: 'The worktop', unread: true, from: { name: 'Tom Hartley' }, at: ago(5) }, { id: 'b', title: 'Mei Lin', detail: 'Paint' }, { id: 'c', title: 'Ben Okafor', detail: 'Shelves', at: 'Monday' }];
const columns = [{ id: 'name', label: 'Customer' }, { id: 'state', label: 'Status', filter: true }, { id: 'note', label: 'Note', hidden: true }, { id: 'total', label: 'Total', kind: 'number' as const }];
const orders = Array.from({ length: 30 }, (_, i) => ({ id: `o${i}`, cells: { name: `Customer ${String(i).padStart(2, '0')}`, state: i % 3 ? 'Sent' : 'Late', note: 'x', total: i } }));

describe('changes to built components', () => {
  it('Dialog waits for the name to be typed', async () => {
    const go = vi.fn(); const user = userEvent.setup();
    show(<Dialog open onClose={none} title="Delete Marlow Studio?" typed="Marlow Studio" action={{ label: 'Delete the studio', variant: 'danger', onPress: go }} />);
    await user.click(by('Delete the studio'));
    expect(go).not.toHaveBeenCalled();
    expect(screen.getByText('Type Marlow Studio first')).toBeTruthy();
    await user.type(screen.getByLabelText('Type Marlow Studio to delete it'), ' marlow studio');
    await user.click(by('Delete the studio'));
    expect(go).toHaveBeenCalledTimes(1);
  });
  it('Sheet asks before typed words are lost, and stays when told to', async () => {
    const close = vi.fn(); const user = userEvent.setup();
    show(<Sheet open unsaved onClose={close} title="Order" action={{ label: 'Save', onPress: none }}><FormField label="Name"><Input value="Tom" onChange={none} /></FormField></Sheet>);
    await user.click(by('Close'));
    expect(screen.getByText('Leave without saving?')).toBeTruthy();
    await user.click(by('Keep editing'));
    expect(close).not.toHaveBeenCalled();
    await user.click(by('Close'));
    await user.click(by('Leave'));
    expect(close).toHaveBeenCalledTimes(1);
  });
  it('Empty State gives a reference after a second try that did not work', async () => {
    const user = userEvent.setup();
    show(<EmptyState kind="broken" title="Orders could not be loaded" reference="K7-20" action={{ label: 'Try again', onPress: async () => false }} />);
    await user.click(by('Try again'));
    await waitFor(() => expect(screen.getByText(/Still no answer/)).toBeTruthy());
    expect(screen.queryByText(/K7-20/)).toBeNull();
    await user.click(by('Try again'));
    await waitFor(() => expect(screen.getByText(/K7-20/)).toBeTruthy());
  });
  it('Inline Edit takes one of a list, and puts it back when refused', async () => {
    const save = vi.fn(async () => 'Only an owner can do that'); const user = userEvent.setup();
    show(<InlineEdit label="Status" value="sent" takes="choice" options={[{ value: 'sent', label: 'Sent' }, { value: 'late', label: 'Late' }]} onSave={save} />);
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('option', { name: 'Late' }));
    expect(save).toHaveBeenCalledWith('late');
    await waitFor(() => expect(screen.getByText('Only an owner can do that')).toBeTruthy());
    expect(screen.getByRole('combobox').textContent).toContain('Sent');
  });
  it('File Dropzone opens a file that is there, and shows a picture', () => {
    show(<FileDropzone label="Photos" accept={['jpg', 'pdf']} files={[{ id: 'p', name: 'bench.jpg', src: '/s.jpg', href: '/l.jpg' }, { id: 'q', name: 'quote.pdf', href: '/q.pdf' }]} onAdd={none} onRemove={none} />);
    expect(by('Open bench.jpg')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Open quote.pdf in a new tab' }).getAttribute('href')).toBe('/q.pdf');
  });
  it('Filter Toolbar reads as sentences, and keeps a view', async () => {
    const filters = [{ id: 'due', label: 'Due', takes: 'date' as const }, { id: 'state', label: 'Status', options: [{ value: 'late', label: 'Late' }, { value: 'sent', label: 'Sent' }] }];
    expect(sentenceOf({ search: '', on: { due: ['2027-04-01'] }, how: { due: 'before' } }, filters[0]!)).toMatch(/^Due before 1 April/);
    expect(sentenceOf({ search: '', on: { state: ['late', 'sent'] } }, filters[1]!)).toBe('Status is Late or Sent');
    const view = vi.fn(); const user = userEvent.setup();
    show(<FilterToolbar label="Orders" value={{ search: '', on: {} }} onChange={none} filters={filters} views={[{ id: 'all', label: 'All', value: { search: '', on: {} } }, { id: 'late', label: 'Late ones', value: { search: '', on: { state: ['late'] } } }]} view="all" onView={view} />);
    await user.click(screen.getByText('Late ones'));
    expect(view).toHaveBeenCalledWith('late');
  });
  it('Notification List folds into a bell that says how many are new', async () => {
    const user = userEvent.setup();
    show(<NotificationList look="bell" unread={3} onRead={none} items={[{ id: '1', title: 'Order 1042 is late', at: ago(3) }]} />);
    const bell = by(/3/);
    await user.click(bell);
    expect(screen.getByText('Order 1042 is late')).toBeTruthy();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(bell.getAttribute('aria-expanded')).toBe('false'));
  });
  it('charts have their choices above them', async () => {
    const span = vi.fn(), stacked = vi.fn(); const user = userEvent.setup();
    show(<><LineChart label="Sales" summary="Up" at={['Jan', 'Feb']} lines={[{ name: 'Derby', values: [1, 2] }]} spans={[{ id: 'm', label: 'Month' }, { id: 'y', label: 'Year' }]} span="m" onSpan={span} /><BarChart label="Orders" summary="Up" at={['Q1', 'Q2']} bars={[{ name: 'Shop', values: [1, 2] }, { name: 'Online', values: [2, 3] }]} onStacked={stacked} /></>);
    await user.click(screen.getByRole('radio', { name: 'Year' }));
    expect(span).toHaveBeenCalledWith('y');
    await user.click(within(screen.getByRole('radiogroup', { name: 'How the bars stand' })).getAllByRole('radio')[1]!);
    expect(stacked).toHaveBeenCalledWith(true);
  });
});









describe('what the pictures showed', () => {
  const months = ['January', 'February'];
  it('says why a chart of nothing but noughts is empty, and draws them when nobody says why', () => {
    const { rerender } = show(<BarChart label="Orders" summary="None" at={months} bars={[{ name: 'Kitchens', values: [0, 0] }]} empty="No orders in these months." />);
    expect(screen.getByText('No orders in these months.')).toBeTruthy();
    rerender(<DesignSystem theme="vellum"><BarChart label="Orders" summary="None" at={months} bars={[{ name: 'Kitchens', values: [0, 0] }]} /></DesignSystem>);
    expect(screen.queryByText('No orders in these months.')).toBeNull();
  });
  });

