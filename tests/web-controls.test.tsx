import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { daysIn, joined, opensAt, orderOf, yearsOf } from '../components/date-picker/turns';
import { Reels } from '../components/date-picker/reels.web';
import { DatePicker, FormField, Input, List, ListRow, Slider, TimePicker, } from '../components/index';
import { stepped, within as limited } from '../components/input/numbers';
import { bend, carry, stretch } from '../components/slider/feel';
import { handOf, shortWay, timeAt, turned } from '../components/time-picker/clock';
import { keep } from '../components/shared/kept';

beforeAll(() => { window.PointerEvent ??= class extends MouseEvent { pointerId = 1; } as never; });
const problems = vi.spyOn(console, 'error');
afterEach(() => { vi.useRealTimers(); cleanup(); const calls = problems.mock.calls.map((c) => String(c[0])).filter((x) => !/Not implemented/.test(x)); problems.mockClear(); expect(calls).toEqual([]); });
const none = () => {};
const by = (name: string | RegExp) => screen.getByRole('button', { name });
function Held<T>({ start, children }: { start: T; children: (v: T, set: (v: T) => void) => ReactNode }) { const [v, set] = useState(start); return children(v, set); }
/** Drags from one place to another, in page pixels. */
const drag = (el: Element, dx: number, more: object = {}) => {
  fireEvent.pointerDown(el, { button: 0, clientX: 0, clientY: 0, pointerId: 1 });
  for (let i = 1; i <= 10; i++) fireEvent.pointerMove(el, { clientX: (dx * i) / 10, clientY: 0, pointerId: 1, ...more });
  fireEvent.pointerUp(el, { clientX: dx, clientY: 0, pointerId: 1 });
};
const across: [string, string] = ['Formal', 'Friendly'], up: [string, string] = ['Brief', 'Detailed'];

describe('controls for special work', () => {
  const each: Record<string, ReactNode> = {
    ruler: <Slider label="Weight" look="ruler" value={72.5} min={40} max={140} step={0.5} onChange={none} hint="Before breakfast" />, 'ruler across 0': <Slider label="Straighten" look="ruler" value={-3} min={-45} max={45} onChange={none} />,
    lens: <Slider label="Price" value={[20, 40]} onChange={none} spread={Array.from({ length: 60 }, (_, i) => i % 9)} lens />, whole: <Slider label="Period" value={[4, 12]} max={52} onChange={none} spread={Array.from({ length: 52 }, (_, i) => i)} whole />,
    scrub: <FormField label="Width"><Input type="number" prefix="W" value="320" onChange={none} scrub={{ min: 1, max: 640 }} /></FormField>, dial: <TimePicker label="Wake me at" value="07:30" onChange={none} dial />, reels: <DatePicker label="Born" value="1988-03-04" onChange={none} reels />, 'reels, open': <Reels value={null} onPick={none} onDone={none} locale="en-GB" />,
          };
  const faults = async (el: Element) => { const { violations } = await axe.run(el, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } }); return violations.map((v) => `${v.id}: ${v.nodes[0]!.html.slice(0, 160)}`); };
  it.each(Object.entries(each))('%s has no accessibility faults', async (_, ui) => {
    const { container } = render(<main>{ui}</main>);
    await act(async () => { await new Promise((done) => { setTimeout(done, 40); }); });
    expect(await faults(container)).toEqual([]);
  });
    it.each(Object.entries(each))('%s can be drawn on a server', (_, ui) => { expect(typeof renderToString(ui)).toBe('string'); });
});

describe('Slider, further', () => {
  it('stretches less and less', () => { expect(stretch(20)).toBeGreaterThan(stretch(10)); expect(stretch(200) - stretch(100)).toBeLessThan(stretch(100)); expect(stretch(5000)).toBeLessThanOrEqual(16); expect(stretch(-20)).toBeCloseTo(-stretch(20)); });
  it('keeps the ends of a lens where they are', () => { expect(bend(0, 0.3, 1)).toBeCloseTo(0); expect(bend(1, 0.3, 1)).toBeCloseTo(1); expect(bend(0.3, 0.3, 1)).toBeCloseTo(0.3); expect(bend(0.35, 0.3, 1)).toBeGreaterThan(0.35); });
  it('moves a whole range, and keeps its length', () => { expect(carry([4, 12], 1, 50, 0, 52, 1).reduce((a, b) => b - a)).toBe(8); });
  it('turns a ruler with keys', async () => {
    render(<Held start={72.5}>{(v, set) => <Slider label="Weight" look="ruler" value={v} onChange={set} min={40} max={140} step={0.5} />}</Held>);
    const ruler = screen.getByRole('slider', { name: 'Weight' });
    ruler.focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(ruler.getAttribute('aria-valuenow')).toBe('73.5');
    await userEvent.keyboard('{End}{ArrowRight}');
    expect(ruler.getAttribute('aria-valuenow')).toBe('140');
  });
  it('has three stops for a whole range', async () => {
    const seen = vi.fn();
    render(<Held start={[4, 12] as [number, number]}>{(v, set) => <Slider label="Period" value={v} onChange={(x) => { seen(x); set(x); }} max={52} whole />}</Held>);
    const stops = screen.getAllByRole('slider');
    expect(stops).toHaveLength(3);
    stops[1]!.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(seen).toHaveBeenLastCalledWith([5, 13]);
  });
});

describe('a number that is dragged', () => {
  const Size = ({ start = '320', on = none }: { start?: string; on?: (v: string) => void }) => <Held start={start}>{(v, set) => <Input label="Width" type="number" prefix="W" value={v} onChange={(x) => { on(x); set(x); }} scrub={{ min: 1, max: 640 }} />}</Held>;
  const field = () => screen.getByRole<HTMLInputElement>('spinbutton');
  it('steps without strange decimals, and stops at its limits', () => { expect(stepped('0.2', 1, { step: 0.1 })).toBe('0.3'); expect(stepped('639', 10, { max: 640 })).toBe('640'); expect(stepped('', 1, {})).toBe('1'); expect(limited('900', { max: 640 })).toBe('640'); expect(limited('', { min: 1 })).toBe(''); });
  it('goes one step for every 4', () => { render(<Size />); drag(screen.getByText('W'), 80); expect(field().value).toBe('340'); });
  it('goes ten at a time with Shift', () => { render(<Size />); drag(screen.getByText('W'), 40, { shiftKey: true }); expect(field().value).toBe('420'); });
  it('turns back at once at a limit', () => {
    render(<Size start="638" />);
    const handle = screen.getByText('W');
    fireEvent.pointerDown(handle, { button: 0, clientX: 0, pointerId: 1 });
    for (const clientX of [100, 200, 300, 292]) fireEvent.pointerMove(handle, { clientX, pointerId: 1 });
    expect(field().value).toBe('638');
  });
  it('chooses the number when it is only pressed', () => { render(<Size />); drag(screen.getByText('W'), 0); expect(document.activeElement).toBe(field()); });
  it('has arrow keys, and moves a typed number inside the limits', async () => {
    render(<Size />);
    field().focus();
    await userEvent.keyboard('{ArrowUp}{Shift>}{ArrowUp}{/Shift}');
    expect(field().value).toBe('331');
    await userEvent.clear(field()); await userEvent.type(field(), '9000'); await userEvent.tab();
    expect(field().value).toBe('640');
  });
});

describe('TimePicker, on a clock face', () => {
  it('has two rings, and one where the day is in halves', () => {
    expect(handOf('15:00', 'hour', false).far).toBeLessThan(handOf('03:00', 'hour', false).far);
    expect(handOf('15:00', 'hour', true)).toEqual(handOf('03:00', 'hour', true));
  });
  it('takes the short way', () => { expect(shortWay(350, 10)).toBe(370); expect(shortWay(10, 350)).toBe(-10); });
  it('reads a place on the face', () => {
    expect(timeAt(0.9, 0.5, '07:30', 'hour', false, 5, {})).toBe('03:30');
    expect(timeAt(0.76, 0.5, '07:30', 'hour', false, 5, {})).toBe('15:30');
    expect(timeAt(0.5, 0.1, '07:30', 'hour', false, 5, {})).toBe('12:30');
    expect(timeAt(0.5, 0.25, '07:30', 'hour', false, 5, {})).toBe('00:30');
    expect(timeAt(0.9, 0.5, '19:30', 'hour', true, 5, {})).toBe('15:30');
    expect(timeAt(0.5, 0.95, '07:12', 'minute', false, 5, {})).toBe('07:30');
  });
  it('never stops on an hour that is not allowed', () => {
    const limits = { min: '08:00', max: '18:00' };
    expect(timeAt(0.9, 0.5, '10:00', 'hour', false, 5, limits)).toBe('15:00');
    expect(turned('18:00', 'hour', 1, limits)).toBe('08:00');
  });
  it('sets the hour, then the minutes, then closes', async () => {
    render(<Held start={'07:30' as string | null}>{(v, set) => <TimePicker label="Wake me at" value={v} onChange={set} dial />}</Held>);
    await userEvent.click(by('Open clock'));
    expect(document.activeElement).toBe(screen.getByRole('slider', { name: 'Hour' }));
    await userEvent.keyboard('{ArrowRight}{Enter}');
    expect(screen.getByRole('slider', { name: 'Minute' })).toBeTruthy();
    await userEvent.keyboard('{PageUp}{Enter}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe('08:35');
  });
  it('sets nothing when it is only opened', async () => {
    const on = vi.fn();
    render(<TimePicker label="Wake me at" value={null} onChange={on} dial />);
    await userEvent.click(by('Open clock')); await userEvent.keyboard('{Escape}');
    expect(on).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('leaves the list alone without dial', () => { render(<TimePicker label="Start" value="09:30" onChange={none} />); expect(screen.getByRole('combobox')).toBeTruthy(); });
});

describe('DatePicker, on reels', () => {
  it('knows shorter months, and leap years', () => { expect(daysIn(2024, 2)).toBe(29); expect(joined([2023, 2, 31])).toBe('2023-02-28'); });
  it('puts the reels in the order people expect', () => { expect(orderOf('en-GB')).toEqual(['day', 'month', 'year']); expect(orderOf('en-US')).toEqual(['month', 'day', 'year']); expect(orderOf('ja-JP')).toEqual(['year', 'month', 'day']); });
  it('opens inside its limits', () => { expect(opensAt(null, undefined, '1980-01-01')).toBe('1980-01-01'); expect(opensAt('1988-03-04')).toBe('1988-03-04'); expect(yearsOf('1988-03-04', '1980-01-01', '1990-01-01')).toHaveLength(11); });
  it('turns 31 January back to 28 February', async () => {
    const on = vi.fn();
    render(<Held start={'1990-01-31' as string | null}>{(v, set) => <Reels value={v} onPick={(x) => { on(x); set(x); }} onDone={none} locale="en-GB" />}</Held>);
    screen.getByRole('spinbutton', { name: 'Month' }).focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(on).toHaveBeenLastCalledWith('1990-02-28');
    expect(screen.getByRole('spinbutton', { name: 'Day' }).getAttribute('aria-valuetext')).toBe('28');
    await userEvent.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(screen.getByRole('spinbutton', { name: 'Day' }));
  });
  it('sets nothing until something is turned, or Done is pressed', async () => {
    const on = vi.fn();
    render(<Reels value={null} onPick={on} onDone={none} locale="en-GB" max="1980-01-01" />);
    expect(on).not.toHaveBeenCalled();
    await userEvent.click(by('Done'));
    expect(on).toHaveBeenCalledWith('1980-01-01');
  });
  it('is only the field on a wide screen', () => { render(<DatePicker label="Born" value={null} onChange={none} reels />); expect(screen.queryByRole('button')).toBeNull(); });
});



