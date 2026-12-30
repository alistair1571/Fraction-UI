import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { Badge, CodeBlock, DesignSystem, DetailsList, List, ListRow, MetricCard, Table, Timeline, TreeView, type TableProps } from '../components/index.native';
import { vellum } from '../dist/vellum.native';

const problems = vi.spyOn(console, 'error');
afterEach(() => { vi.useRealTimers(); cleanup(); const own = problems.mock.calls.map((c) => String(c[0])).filter((x) => /needs a|Pass (pick|copy)|same key|Put DesignSystem/.test(x)); problems.mockClear(); expect(own).toEqual([]); });
// A phone's width, for what changes with it.
const wide = (n: number) => { Object.defineProperty(document.documentElement, 'clientWidth', { value: n, configurable: true }); Object.defineProperty(window, 'innerWidth', { value: n, configurable: true }); window.dispatchEvent(new Event('resize')); };
beforeAll(() => wide(390));
afterAll(() => wide(1024));
const none = () => {};
const yes = async () => true as const;
const show = (ui: ReactNode, more: object = {}) => render(<DesignSystem theme={vellum} mode="light" {...more}>{ui}</DesignSystem>);
const by = (name: string | RegExp) => screen.getByRole('button', { name });

const columns: TableProps['columns'] = [{ id: 'customer', label: 'Customer' }, { id: 'status', label: 'Status' }, { id: 'total', label: 'Total', kind: 'number' }];
const rows: TableProps['rows'] = [['p', 'Pier Studio', 'Late', 1150], ['h', 'Harbour Loft', 'Sent', 420]].map(([id, customer, status, total]) => ({ id: String(id), cells: { customer: customer!, status: { show: <Badge label={String(status)} />, sort: status! }, total: total! } }));
const stages = [{ id: 'survey', label: 'Survey' }, { id: 'making', label: 'Making' }];
const visits = [{ id: 'v', title: 'Fitting', start: '2030-03-12T10:00', end: '2030-03-12T12:00', group: 'ben' }];

describe('data in an app', () => {
  it('shows facts, figures, history and code', () => {
    show(<>
      <DetailsList label="Order" items={[{ label: 'Customer', value: 'Pier Studio' }, { label: 'Tracking', value: null }]} />
      <MetricCard label="Sales" value="£4,210" change={{ text: '12% more', way: 'up', good: true }} />
      <Timeline label="History" items={[{ id: 'a', title: 'Ada made it', at: '2030-03-10T09:00:00' }]} />
      <CodeBlock code="npm test" language="shell" />
    </>);
    expect(screen.getByText('Not set')).toBeTruthy();
    expect(screen.getByLabelText(/^Sales, £4,210, 12% more/)).toBeTruthy();
    expect(screen.getByText('Ada made it')).toBeTruthy();
    expect(screen.getByLabelText('Command').textContent).toContain('npm test');
  });
    it('is a list of rows on a phone, each read as one', () => {
    const open = vi.fn();
    show(<Table label="Invoices" columns={columns} rows={rows.map((x) => ({ ...x, onPress: () => open(x.id) }))} format={{ total: (n) => `£${n}` }} totals={{ total: '£1,570' }} />);
    fireEvent.click(by(/Pier Studio.*Late.*£1150/));
    expect(open).toHaveBeenCalledWith('p');
    expect(screen.getByText('£1,570')).toBeTruthy();
  });
  it('says every column on a phone when the row goes somewhere', () => {
    show(<Table label="Invoices" columns={[...columns, { id: 'by', label: 'Taken by', phone: 'inside' }]} rows={rows.map((x) => ({ ...x, cells: { ...x.cells, by: 'Priya' }, onPress: () => {} }))} />);
    expect(by(/Pier Studio.*Priya/)).toBeTruthy();
  });
  it('is a real table on a tablet, sorted by its column names', () => {
    wide(1024);
    show(<Table label="Invoices" columns={columns} rows={rows} />);
    fireEvent.click(screen.getByLabelText(/^Sort by Total/));
    const both = screen.getAllByLabelText(/^Customer /).map((x) => x.getAttribute('aria-label'));
    expect(both[0]).toContain('Pier Studio');
    wide(390);
  });
  });

describe('moving things without dragging', () => {
      it('gives a row its actions by name', () => {
    show(<List label="Messages"><ListRow title="Pier Studio" onPress={none} actions={[{ label: 'Archive', icon: 'check', onPress: none }]} /></List>);
    expect(screen.getByText('Pier Studio')).toBeTruthy();
  });
});
