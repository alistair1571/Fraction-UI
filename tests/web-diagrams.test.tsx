import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { LineChart, } from '../components/index';
import { between, nearest } from '../components/line-chart/journey';
import { partOf, reached } from '../components/shared/clock';
import { mistakes, rounds, wrote } from '../site/charts';
import { eveningKinds, measured, pierKeys, } from '../site/diagrams';

// The test page has no CSS.escape. Every browser does.
beforeAll(() => { globalThis.CSS ??= { escape: (x: string) => x } as never; window.PointerEvent ??= class extends MouseEvent { pointerId = 1; } as never; });
const problems = vi.spyOn(console, 'error');
afterEach(() => { vi.useRealTimers(); cleanup(); const calls = problems.mock.calls.map((c) => String(c[0])).filter((x) => !/Not implemented/.test(x)); problems.mockClear(); expect(calls).toEqual([]); });
const none = () => {};
const by = (name: string | RegExp) => screen.getByRole('button', { name });
/** Lets pictures play for a while. The clock moves 100 ms at most for each frame. */
const pass = async (ms: number) => { await act(async () => { await vi.advanceTimersByTimeAsync(ms); }); };
const fake = () => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
const learning = { label: 'Mistakes', summary: 'They fell from 61 to 4', at: rounds, lines: [{ name: 'Mistakes', values: mistakes }], stops: wrote };

describe('pictures that explain', () => {
  const each: Record<string, ReactNode> = {
                    'LineChart, stops': <LineChart {...learning} />,
  };
  it.each(Object.entries(each))('%s has no accessibility faults', async (_, ui) => {
    const { container } = render(<main>{ui}</main>);
    await act(async () => { await new Promise((done) => { setTimeout(done, 40); }); });
    const { violations } = await axe.run(container, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
    expect(violations.map((v) => `${v.id}: ${v.nodes[0]!.html.slice(0, 160)}`)).toEqual([]);
  });
  it.each(Object.entries(each))('%s can be drawn on a server', (_, ui) => { expect(typeof renderToString(ui)).toBe('string'); });
  it.each([['LineChart', <LineChart {...learning} />]])('%s never plays by itself, can be paused, and goes back to rest', async (_, ui) => {
    fake();
    const { container } = render(ui);
    const before = container.innerHTML;
    await pass(3000);
    expect(container.innerHTML).toBe(before);
    fireEvent.click(by(/^Play/));
    await pass(400);
    fireEvent.click(by(/^Pause/));
    const held = container.textContent;
    await pass(2000);
    expect(container.textContent).toBe(held);
    fireEvent.click(by(/^Play/));
    await pass(60000);
    expect(by(/^Play/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Pause/ })).toBeNull();
  });
  it('knows where it is in time', () => { expect(partOf(-1, 0, 100)).toBe(1); expect(partOf(50, 0, 100)).toBe(0.5); expect(reached([0, 10, 20], 15)).toBe(1); expect(reached([5], 0)).toBe(-1); });
});









describe('LineChart, places to stop', () => {
  it('knows the figure between two moments', () => { expect(between([0, 10], 0.5)).toBe(5); expect(between([null, 10], 0.5)).toBeNull(); expect(nearest(wrote, 10)).toBe(1); });
  it('starts at the last, and goes to the one that is chosen', async () => {
    render(<LineChart {...learning} />);
    expect(by('After 12,000 rounds').getAttribute('aria-pressed')).toBe('true');
    await userEvent.click(by('Before'));
    expect(screen.getByRole('status').textContent).toBe('Before, 61. the the boat of is of six');
    const line = screen.getByRole('slider');
    line.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(by('After 2,000 rounds').getAttribute('aria-pressed')).toBe('true');
    await userEvent.keyboard('{End}');
    expect(line.getAttribute('aria-valuetext')).toMatch(/^After 12,000 rounds, 4/);
  });
  it('has no Play without them', () => { render(<LineChart {...learning} stops={[]} />); expect(screen.queryByRole('button', { name: /^Play/ })).toBeNull(); });
});
