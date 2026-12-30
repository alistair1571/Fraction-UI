import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { settle, pull } from '../components/list-row/list-row.props';
import { sorted } from '../components/table/table.props';
import { byDay } from '../components/timeline/timeline.props';
import { Badge, Button, CodeBlock, DetailsList, Dialog, EmptyState, List, ListRow, MetricCard, PageHeader, Table, Timeline, TreeView, type TableProps } from '../components/index';

beforeAll(() => {
  window.PointerEvent ??= class extends MouseEvent { pointerId = 1; } as never;
  window.CSS ??= {} as never;
  window.CSS.escape ??= (x: string) => x.replace(/[^\w-]/g, '\\$&');
  document.hasFocus = () => true;
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
});
const problems = vi.spyOn(console, 'error');
beforeEach(() => localStorage.clear());
afterEach(() => { vi.useRealTimers(); cleanup(); const calls = problems.mock.calls.map((c) => String(c[0])); problems.mockClear(); expect(calls).toEqual([]); });
function Held<T>({ start, children }: { start: T; children: (v: T, set: (v: T) => void) => ReactNode }) { const [v, set] = useState(start); return children(v, set); }
const none = () => {};
const yes = async () => true as const;
const button = (name: string | RegExp) => screen.getByRole('button', { name });

const facts = [{ label: 'Customer', value: 'Pier Studio', href: '/pier' }, { label: 'Send to', value: '14 Mill Lane', copy: true }, { label: 'Tracking', value: null }];
const weeks = [3, 9, 6].map((value, i) => ({ label: `week ${i + 1}`, value, shown: `£${value}` }));
const events = [
  { id: 'made', title: 'Ada made it', at: '2030-03-10T09:00:00', by: { name: 'Ada' } },
  { id: 'total', title: 'Ada changed the total', at: '2030-03-11T10:00:00', by: { name: 'Ada' }, change: { from: '£1,150', to: '£1,200' } },
];
const files = [{ id: 'plans', label: 'Plans', items: [{ id: 'roof', label: 'Roof.pdf' }] }, { id: 'photos', label: 'Photos', items: [] }, { id: 'quote', label: 'Quote.pdf' }];
const order = { id: 'ord_1', paid: true, token: 'sk_live', customer: { name: 'Pier' }, items: [1, 2] };
const stops = [{ id: 'a', title: 'Mill Lane' }, { id: 'b', title: 'Harbour Loft' }, { id: 'c', title: 'Station Road' }];
const stages = [{ id: 'survey', label: 'Survey' }, { id: 'making', label: 'Making', limit: 1 }];
const cards = [{ id: 'q', column: 'survey', title: 'Quay Street', detail: 'Tuesday', people: [{ name: 'Ben' }] }, { id: 'e', column: 'survey', title: 'Elm Row' }, { id: 'm', column: 'making', title: 'Mill Lane' }];
const columns: TableProps['columns'] = [{ id: 'customer', label: 'Customer' }, { id: 'status', label: 'Status' }, { id: 'total', label: 'Total', kind: 'number', edit: true }];
const rows: TableProps['rows'] = [['p', 'Pier Studio', 'Late', 1150], ['h', 'Harbour Loft', 'Sent', 420], ['m', 'Mill Lane', 'Paid', 6240]].map(([id, customer, status, total]) => ({ id: String(id), cells: { customer: customer!, status: { show: <Badge label={String(status)} />, sort: status! }, total: total! } }));
const visits = [{ id: 'v', title: 'Fitting', start: '2030-03-12T10:00', end: '2030-03-12T12:00', group: 'ben' }, { id: 'w', title: 'Trade show', start: '2030-03-12', end: '2030-03-13' }];
const diary = { label: 'Visits', items: visits, date: '2030-03-12', onDate: none, onOpen: none, groups: [{ id: 'ada', label: 'Ada' }, { id: 'ben', label: 'Ben' }] };
const names = () => screen.getAllByRole('rowheader').map((x) => x.textContent);

const each: Record<string, ReactNode> = {
  DetailsList: <DetailsList label="Order" items={facts} />,
  DetailsWaiting: <DetailsList label="Order" items={facts} loading />,
  MetricCard: <MetricCard label="Sales" value="£4,210" change={{ text: '12% more', way: 'up', good: true }} trend={weeks} href="/sales" />,
  Unknown: <MetricCard label="Sales" value={null} note="No sales yet" />,
  Timeline: <Timeline label="History" items={events} onMore={async () => {}} />,
  CodeBlock: <CodeBlock title="a.ts" language="tsx" lines={[2]} numbers code={'const a = 1;\nconst b = 2;'} />,
  Versions: <CodeBlock language="shell" code={[{ label: 'npm', code: 'npm i vellum' }, { label: 'pnpm', code: 'pnpm add vellum' }]} />,
  TreeView: <TreeView label="Files" items={files} current="roof" onOpen={none} onMove={yes} />,
            Table: <Table label="Invoices" columns={columns} rows={rows} selected={['p']} onSelect={none} actions={[{ label: 'Remind', onPress: none }]} totals={{ total: '£7,810' }} />,
  Editing: <Table label="Prices" columns={columns} rows={rows} onEdit={yes} />,
  Nested: <Table label="Accounts" columns={columns} rows={[{ ...rows[0]!, rows: [rows[1]!] }]} />,
  Waiting: <Table label="Invoices" columns={columns} rows={[]} loading />,
  Empty: <Table label="Invoices" columns={columns} rows={[]} empty={<EmptyState title="No invoices yet" />} />,
      Swipe: <List label="Messages"><ListRow title="Pier Studio" href="/pier" actions={[{ label: 'Archive', icon: 'check', onPress: none }, { label: 'Delete', icon: 'delete', tone: 'negative', onPress: none }]} /></List>,
};

describe('all of them', () => {
  it.each(Object.entries(each))('%s has nothing axe can find', async (_, ui) => {
    const { container } = render(<main><h1>Page</h1>{ui}</main>);
    const found = await axe.run(container, { rules: { 'color-contrast': { enabled: false }, 'heading-order': { enabled: false } } });
    expect(found.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' ')}`)).toEqual([]);
  });
  it.each(Object.entries(each))('%s is written on a server', (_, ui) => { expect(renderToString(ui).length).toBeGreaterThan(20); });
});

describe('facts and figures', () => {
  it('says what is not set, and shows no old value while loading', () => {
    const { rerender } = render(<DetailsList label="Order" items={facts} />);
    expect(screen.getByText('Not set')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Pier Studio' }).getAttribute('href')).toBe('/pier');
    rerender(<DetailsList label="Order" items={facts} loading />);
    expect(screen.queryByText('Pier Studio')).toBeNull();
    expect(screen.getByText('Customer')).toBeTruthy();
  });
  it('reads a metric as one sentence, and the trend in words', () => {
    render(<MetricCard label="Sales" value="£4,210" change={{ text: '12% more', way: 'up', good: true }} trend={weeks} />);
    expect(screen.getByText(/^Sales, £4,210, 12% more/)).toBeTruthy();
    expect(screen.getByText(/The highest was £9 on week 2/)).toBeTruthy();
  });
  it('puts events under their day, newest first', () => {
    const now = new Date('2030-03-11T12:00:00');
    expect(byDay(events, 'newest', now).map((d) => [d.day, d.items.length])).toEqual([['Today', 1], ['Yesterday', 1]]);
    expect(byDay(events, 'oldest', now)[0]!.day).toBe('Yesterday');
  });
});

describe('Timeline', () => {
  it('moves focus to the first that came, when the button goes with the last', async () => {
    render(<Held start={false}>{(all, set) => <Timeline label="History" items={all ? events : events.slice(1)} {...(all ? {} : { onMore: async () => set(true) })} />}</Held>);
    await userEvent.click(button('Show older'));
    await waitFor(() => expect(document.activeElement!.textContent).toContain('Ada made it'));
  });
});

describe('Code Block', () => {
  it('remembers one version for every block', () => {
    const code = [{ label: 'npm', code: 'npm i a' }, { label: 'pnpm', code: 'pnpm add a' }];
    const { container } = render(<><CodeBlock language="shell" code={code} /><CodeBlock language="shell" code={code} /></>);
    fireEvent.click(screen.getAllByText('pnpm')[0]!);
    expect([...container.querySelectorAll('pre')].map((x) => /pnpm add a/.test(x.textContent!))).toEqual([true, true]);
  });
  it('draws a language it does not know as plain text', () => { expect(render(<CodeBlock language={'rust' as never} code="fn main() {}" />).container.textContent).toContain('fn main() {}'); });
  it('stops at 20 lines until asked', () => {
    const { container } = render(<CodeBlock code={Array.from({ length: 32 }, (_, i) => `line ${i + 1}`).join('\n')} />);
    expect(container.textContent).not.toContain('line 32');
    fireEvent.click(button(/Show all 32 lines/));
    expect(container.textContent).toContain('line 32');
  });
});

describe('Tree View', () => {
  it('opens to what is current, and moves with the arrows', async () => {
    const open = vi.fn();
    render(<TreeView label="Files" items={files} current="roof" onOpen={open} />);
    const now = screen.getByRole('treeitem', { name: /Roof/ });
    now.focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(document.activeElement!.textContent).toContain('Plans');
    await userEvent.keyboard('{ArrowLeft}');
    expect(document.activeElement!.getAttribute('aria-expanded')).toBe('false');
    await userEvent.keyboard('{End}{Enter}');
    expect(open).toHaveBeenCalledWith('quote');
  });
  it('fetches a folder once, and says when it is empty', async () => {
    const fetch = vi.fn(async () => {});
    render(<TreeView label="Files" items={[{ id: 'y', label: '2026', items: null }, { id: 'z', label: 'Receipts', items: [] }]} onOpen={none} onFetch={fetch} />);
    fireEvent.click(screen.getByText('2026'));
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    fireEvent.click(screen.getByText('Receipts'));
    expect(screen.getByText('Nothing in here')).toBeTruthy();
    await act(async () => {});
  });
});




describe('Table', () => {
  it('sorts by itself, largest first for numbers, then turns round', async () => {
    render(<Table label="Invoices" columns={columns} rows={rows} />);
    await userEvent.click(button(/Total/));
    expect(names()).toEqual(['Mill Lane', 'Pier Studio', 'Harbour Loft']);
    expect(screen.getByRole('columnheader', { name: /Total/ }).getAttribute('aria-sort')).toBe('descending');
    await userEvent.click(button(/Total/));
    expect(names()[0]).toBe('Harbour Loft');
  });
  it('puts what has no value last, either way', () => {
    const some = [{ id: '1', cells: { a: null } }, { id: '2', cells: { a: 1 } }, { id: '3', cells: { a: 2 } }];
    expect([true, false].map((down) => sorted(some, { by: 'a', down }).at(-1)!.id)).toEqual(['1', '1']);
  });
  it('chooses one, all, and a run with Shift', async () => {
    const act1 = vi.fn();
    const user = userEvent.setup();
    render(<Held start={[] as string[]}>{(v, set) => <Table label="Invoices" columns={columns} rows={rows} selected={v} onSelect={set} actions={[{ label: 'Remind', onPress: act1 }]} />}</Held>);
    const squares = () => screen.getAllByRole('checkbox') as HTMLInputElement[];
    await user.click(squares()[1]!);
    await user.keyboard('{Shift>}');
    await user.click(squares()[3]!);
    await user.keyboard('{/Shift}');
    await user.click(button('Remind'));
    expect([...act1.mock.calls[0]![0]].sort()).toEqual(['h', 'm', 'p']);
    // What was chosen is done with.
    await waitFor(() => expect(squares().some((x) => x.checked)).toBe(false));
    await user.click(squares()[0]!);
    expect(squares().every((x) => x.checked)).toBe(true);
  });
  it('saves a cell on Enter, leaves it on Escape, and says why it was refused', async () => {
    const edit = vi.fn(async (_: string, __: string, v: string) => (v === '5' ? 'Too low' : true as const));
    render(<Table label="Prices" columns={columns} rows={rows} onEdit={edit} />);
    const cell = () => screen.getByText('420');
    await userEvent.click(cell());
    const field = () => screen.getByRole('textbox');
    await userEvent.clear(field()); await userEvent.type(field(), '9{Escape}');
    expect(edit).not.toHaveBeenCalled();
    await userEvent.click(cell());
    await userEvent.clear(field()); await userEvent.type(field(), '5{Enter}');
    expect(edit).toHaveBeenCalledWith('h', 'total', '5');
    expect((await screen.findByRole('alert')).textContent).toContain('Too low');
    expect(cell()).toBeTruthy();
  });
  it('opens a row to show its parts', async () => {
    render(<Table label="Accounts" columns={columns} rows={[{ ...rows[0]!, rows: [rows[1]!] }]} />);
    expect(screen.queryByText('Harbour Loft')).toBeNull();
    await userEvent.click(button('What is in Pier Studio'));
    expect(screen.getByText('Harbour Loft')).toBeTruthy();
  });
});


describe('a row with actions', () => {
  it('does the first when swiped all the way, but never one that destroys', () => {
    const archive = { label: 'Archive', icon: 'check' as const, onPress: none }, remove = { ...archive, tone: 'negative' as const };
    expect([settle(250, 400, 140, archive), settle(250, 400, 140, remove), settle(80, 400, 140, archive), settle(20, 400, 140, archive)]).toEqual(['do', 'open', 'open', 'shut']);
    expect(pull(240, 140, remove)).toBeLessThan(170);
  });
  it('has the same actions in a menu', async () => {
    const archive = vi.fn();
    render(<List label="Messages"><ListRow title="Pier Studio" onPress={none} actions={[{ label: 'Archive', icon: 'check', onPress: archive }]} /></List>);
    await userEvent.click(button(/More/));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Archive' }));
    expect(archive).toHaveBeenCalledTimes(1);
  });
});

describe('what fresh agents ran into', () => {
  it('says every column on a phone when the row is a link', () => {
    const was = window.matchMedia;
    window.matchMedia = ((query: string) => ({ matches: /max-width|width </.test(query), media: query, addEventListener() {}, removeEventListener() {} })) as never;
    try {
      render(<Table label="Bookings" columns={[{ id: 'guest', label: 'Guest', phone: 'title' }, { id: 'cottage', label: 'Cottage', phone: 'detail' }, { id: 'paid', label: 'Payment' }]} rows={[{ id: 'a', href: '/a', cells: { guest: 'Orla', cottage: 'Gannet', paid: { show: <Badge label="To pay" tone="caution" />, sort: 0 } } }]} />);
      expect(screen.getByRole('link', { name: /Orla.*Gannet.*To pay/ })).toBeTruthy();
    } finally { window.matchMedia = was; }
  });
  it('goes on with the next row when a dialog removes one', async () => {
    function People() {
      const [list, set] = useState(['Agnes', 'Devraj', 'Mo', 'Col']);
      const [going, ask] = useState<string>();
      return <><List label="People">{list.map((x) => <ListRow key={x} title={x} trailing={<Button label="Remove" about={x} onPress={() => ask(x)} />} />)}</List><Dialog open={!!going} onClose={() => ask(undefined)} title={`Remove ${going}?`} action={{ label: 'Remove them', variant: 'danger', onPress: () => { set(list.filter((x) => x !== going)); ask(undefined); } }} /></>;
    }
    render(<People />);
    await userEvent.click(button(/Remove.*Mo/));
    await userEvent.click(button('Remove them'));
    await waitFor(() => expect(document.activeElement).toBe(button(/Remove.*Col/)));
  });
  it('lands on the title of a page whose address is after the #', () => {
    location.hash = '#/new';
    const { rerender } = render(<PageHeader key="new" title="New member" />);
    location.hash = '#/members';
    rerender(<PageHeader key="members" title="Members" />);
    expect(document.activeElement).toBe(screen.getByRole('heading', { level: 1 }));
    location.hash = '';
  });
});
