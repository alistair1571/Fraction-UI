import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { useState, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { columnsOf } from '../components/bar-chart/bar-chart.props';
import { slicesOf } from '../components/donut-chart/donut-chart.props';
import { readingOf } from '../components/gauge/gauge.props';
import { dragged, rangeOf } from '../components/line-chart/line-chart.props';
import { arcPath, apart, huesFor, pathOf, scaleFor, share } from '../components/shared/chart-base';
import { columnsOf as spreadOf } from '../components/slider/spread';
import { BarChart, DonutChart, Gauge, LineChart, MetricCard, Slider, Sparkline, SplitBar, } from '../components/index';

beforeAll(() => { window.PointerEvent ??= class extends MouseEvent { pointerId = 1; } as never; });
const problems = vi.spyOn(console, 'error');
afterEach(() => { cleanup(); const calls = problems.mock.calls.map((c) => String(c[0])); problems.mockClear(); expect(calls).toEqual([]); });
function Held<T>({ start, children }: { start: T; children: (v: T, set: (v: T) => void) => ReactNode }) { const [v, set] = useState(start); return children(v, set); }
const pounds = (n: number) => `£${n.toLocaleString('en-GB')}`;
const at = ['January', 'February', 'March', 'April'];
const lines = [{ name: 'Derby', values: [10, 20, 30, 40] }, { name: 'Matlock', values: [25, null, 24, 26] }];
const words = { label: 'Sales each month', summary: 'Derby passed Matlock in March' };
const parts = [{ name: 'Wages', value: 30 }, { name: 'Materials', value: 60 }, { name: 'Vans', value: 10 }];
const days = [{ date: '2027-03-01', value: 2 }, { date: '2027-03-04', value: 9 }, { date: '2027-03-10', value: 5 }];
const folders = [{ name: 'Photos', value: 60, parts: [{ name: 'Mill Lane', value: 40 }, { name: 'Quay', value: 20 }] }, { name: 'Video', value: 30 }, { name: 'Plans', value: 10 }];
const goals = [{ name: 'Visits', value: 6, goal: 8, unit: 'visits' }, { name: 'Calls', value: 10, goal: 10, unit: 'calls' }];
const none = () => {};
const all: [string, ReactNode][] = [
  ['LineChart', <LineChart {...words} at={at} lines={lines} show={pounds} picked={[0, 3]} onPick={none} target={{ name: 'Goal', value: 35 }} estimateFrom={2} />],
  ['BarChart', <><BarChart {...words} at={at} bars={[{ name: 'Sales', values: [1, 2, 3, 4] }]} onPress={none} /><BarChart {...words} label="Orders" at={at} bars={[{ name: 'Online', values: [1, 2, 3, 4] }, { name: 'Shop', values: [4, 3, 2, 1] }]} rows stacked /></>],
  ['Sparkline', <Sparkline summary="Up by a third" values={[1, 2, 3]} at={at.slice(0, 3)} />],
  ['DonutChart', <><DonutChart {...words} parts={parts} total="Spent" /><DonutChart {...words} label="Assets" parts={parts} total="Everything" onPress={none} /></>],
  ['SplitBar', <SplitBar {...words} parts={parts} of={120} tall />],
  ['Gauge', <><Gauge label="Tank" value={76} min={20} max={90} good={[55, 70]} says="6° above normal" /><Gauge label="Salt" value={null} min={0} max={9} good={[1, 9]} says="" line /></>],
          ['Slider with spread', <Slider label="Price" value={[20, 60]} onChange={none} spread={[1, 4, 2]} hint="7 homes" />],
  ['MetricCard, live', <MetricCard label="Orders" value="12" live={{ since: '14:32', onPause: none }} />],
];

describe('charts', () => {
  it.each(all)('%s can be used by everyone', async (_, ui) => {
    const { container } = render(<main>{ui}</main>);
    const { violations } = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
    expect(violations.map((v) => `${v.id}: ${v.nodes[0]!.html}`)).toEqual([]);
  });
  it.each(all)('%s is drawn on a server', (_, ui) => { expect(renderToString(ui)).toContain('ds-'); });

  it('reads each moment by the arrow keys', () => {
    render(<LineChart {...words} at={at} lines={lines} show={pounds} estimateFrom={2} />);
    const chart = screen.getByRole('slider', { name: words.label });
    expect(chart.getAttribute('aria-valuetext')).toBe('April, estimate: Derby £40, Matlock £26');
    fireEvent.keyDown(chart, { key: 'ArrowLeft' });
    expect(chart.getAttribute('aria-valuetext')).toContain('April');
    fireEvent.keyDown(chart, { key: 'ArrowLeft' });
    fireEvent.keyDown(chart, { key: 'ArrowLeft' });
    expect(chart.getAttribute('aria-valuetext')).toBe('February: Derby £20, Matlock not known');
    fireEvent.keyDown(chart, { key: 'Home' });
    expect(chart.getAttribute('aria-valuetext')).toContain('January');
  });
  it('puts a line away, but never the last one', () => {
    const { container } = render(<LineChart {...words} at={at} lines={lines} />);
    const key = (name: string) => screen.getByRole('button', { name });
    fireEvent.click(key('Derby'));
    expect(key('Derby').getAttribute('aria-pressed')).toBe('false');
    expect([...container.querySelectorAll('.ds-line-one')].map((x) => x.getAttribute('data-hue'))).toEqual(['2']);
    fireEvent.click(key('Matlock'));
    expect(key('Matlock').getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(key('Derby'));
    expect(container.querySelectorAll('.ds-line-one').length).toBe(2);
  });
  it('shows every figure as a table, and goes back', () => {
    render(<LineChart {...words} at={at} lines={lines} show={pounds} />);
    fireEvent.click(screen.getByRole('button', { name: 'Show as a table' }));
    const table = screen.getByRole('table');
    expect(within(table).getAllByRole('row').map((r) => r.textContent)).toEqual(['DerbyMatlock', 'January£10£25', 'February£20Not known', 'March£30£24', 'April£40£26']);
    fireEvent.click(screen.getByRole('button', { name: 'Show as a table' }));
    expect(screen.queryByRole('table')).toBeNull();
  });
  it('moves the frame by its two ends', () => {
    const long = Array.from({ length: 105 }, (_, i) => `Day ${i}`);
    render(<Held<[number, number]> start={[20, 60]}>{(p, set) => <LineChart {...words} at={long} lines={[{ name: 'Visitors', values: long.map((_, i) => i) }]} picked={p} onPick={set} />}</Held>);
    const first = screen.getByRole('slider', { name: 'First shown' });
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(first.getAttribute('aria-valuetext')).toBe('Day 22');
    fireEvent.keyDown(first, { key: 'End' });
    expect(first.getAttribute('aria-valuetext')).toBe('Day 54');
    fireEvent.keyDown(first, { key: 'Home' });
    expect(first.getAttribute('aria-valuetext')).toBe('Day 0');
  });
  it('waits, and says when there is nothing', () => {
    const { rerender, container } = render(<LineChart {...words} at={at} lines={lines} loading />);
    expect(screen.queryByRole('button', { name: 'Show as a table' })).toBeNull();
    rerender(<LineChart {...words} at={[]} lines={[]} empty="No sales yet this year." />);
    expect(screen.getByText('No sales yet this year.')).toBeTruthy();
    expect(container.querySelector('svg')).toBeNull();
    rerender(<LineChart {...words} at={at} lines={[{ name: 'Derby', values: [null, null, null, null] }]} />);
    expect(screen.getByText('No figures yet')).toBeTruthy();
  });
        it('holds a live figure while it is paused', () => {
    const pause = vi.fn();
    const card = (value: string, since: string, paused: boolean) => <MetricCard label="Orders" value={value} live={{ since, paused, onPause: pause }} />;
    const { rerender, container } = render(card('12', '14:32', false));
    fireEvent.click(screen.getByRole('button', { name: /Pause/ }));
    expect(pause).toHaveBeenCalledWith(true);
    rerender(card('12', '14:32', true));
    rerender(card('19', '14:40', true));
    expect(container.textContent).toContain('Orders, 12, paused at 14:32');
    expect(container.textContent).not.toContain('19');
    rerender(card('19', '14:40', false));
    expect(container.textContent).toContain('Orders, 19, live');
    rerender(<MetricCard label="Orders" value="19" live={{ since: '14:40', cut: true, onPause: pause }} />);
    expect(container.textContent).toContain('Last figure at 14:40');
  });
});

describe('the sums behind them', () => {
  it('picks round scales', () => {
    expect(scaleFor([2200, 4210], false).ticks).toEqual([2000, 2500, 3000, 3500, 4000, 4500]);
    expect(scaleFor([5, 14], true).low).toBe(0);
    expect(scaleFor([0, 0], true)).toEqual({ low: 0, high: 1, ticks: [0, 0.2, 0.4, 0.6, 0.8, 1] });
    const low = scaleFor([-350, 820], true);
    expect(low.ticks).toContain(0);
    expect(low.low).toBeLessThanOrEqual(-350);
    expect(rangeOf({ lines: [{ name: '', values: [900, 1000] }] }, 0, 1).low).toBeGreaterThan(0);
    expect(rangeOf({ lines: [{ name: '', values: [900, 1000] }], filled: true }, 0, 1).low).toBe(0);
  });
  it('never rounds something to nothing, or nearly all to all', () => {
    expect([share(0, 100), share(0.4, 100), share(0.01, 100), share(7, 100), share(99.8, 100), share(100, 100), share(3, 0)]).toEqual(['0%', '0.4%', 'Under 0.1%', '7%', '99%', '100%', '0%']);
  });
  it('leaves gaps, closes a whole ring, and keeps names apart', () => {
    expect(pathOf([{ x: 0, y: 0 }, null, { x: 2, y: 2 }, { x: 3, y: 3 }])).toBe('M0 0h0.01M2 2L3 3');
    expect(arcPath(50, 40, 0, 1)).toMatch(/Z$/);
    expect(apart([10, 12, 50], 14, 0, 100)).toEqual([10, 24, 50]);
    expect(huesFor([{ colour: 3 }, {}, {}])).toEqual([3, 1, 2]);
  });
  it('keeps the five largest parts, in colours that do not follow their order', () => {
    const many = [1, 2, 3, 4, 5, 6, 7].map((n) => ({ name: `P${n}`, value: n }));
    const slices = slicesOf(many);
    expect(slices.map((s) => s.name)).toEqual(['P7', 'P6', 'P5', 'P4', 'P3', 'Others']);
    expect(slices.at(-1)).toMatchObject({ hue: 0, value: 3 });
    expect(slices.at(-1)!.to).toBeCloseTo(1);
    const a = slicesOf(parts), b = slicesOf(parts.map((p) => (p.name === 'Wages' ? { ...p, value: 90 } : p)));
    expect(a.find((s) => s.name === 'Wages')!.hue).toBe(b.find((s) => s.name === 'Wages')!.hue);
  });
  it('writes only the highest and the latest amounts, and stacks from zero', () => {
    const drawn = (values: number[], mark?: number) => columnsOf({ wide: 600, type: 1, at, sets: 1, values, low: 0, high: 10, scale: scaleFor(values, true), show: String, stacked: false, mark });
    expect(drawn([1, 9, 2, 4]).said).toEqual([1, 3]);
    expect(drawn([1, 2, 3, 9]).said).toEqual([3]);
    expect(drawn([1, 9, 2, 4], 2).said).toEqual([2]);
  });
  it('reads a gauge, and stops its mark at the ends', () => {
    const read = (value: number | null) => readingOf({ value, min: 20, max: 90, good: [55, 70], danger: [45, 80] });
    expect([null, 62, 76, 84, 30].map((v) => read(v).state)).toEqual(['unknown', 'good', 'caution', 'negative', 'negative']);
    expect([read(104).at, read(0).at]).toEqual([1, 0]);
  });
        it('pulls the frame within its ends, and lights the columns inside a range', () => {
    expect(dragged([10, 40], 'both', 90, 99)).toEqual([69, 99]);
    expect(dragged([10, 40], 'from', 90, 99)).toEqual([34, 40]);
    expect(spreadOf([1, 4, 2, 0], 25, 75)).toEqual([{ high: 0.25, on: false }, { high: 1, on: true }, { high: 0.5, on: true }, { high: 0, on: false }]);
  });
});
