import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { DesignSystem, LineChart, } from '../components/index.native';
import { vellum } from '../dist/vellum.native';
import { mistakes, rounds, wrote } from '../site/charts';
import { eveningKinds, measured, } from '../site/diagrams';

const problems = vi.spyOn(console, 'error');
afterEach(() => { vi.useRealTimers(); cleanup(); const own = problems.mock.calls.map((c) => String(c[0])).filter((x) => /needs a|same key|Put DesignSystem|Text strings|eight things/.test(x)); problems.mockClear(); expect(own).toEqual([]); });
const wide = (n: number) => { Object.defineProperty(document.documentElement, 'clientWidth', { value: n, configurable: true }); Object.defineProperty(window, 'innerWidth', { value: n, configurable: true }); window.dispatchEvent(new Event('resize')); };
beforeAll(() => wide(390));
afterAll(() => wide(1024));
const none = () => {};
const show = (ui: ReactNode, more: object = {}) => render(<DesignSystem theme={vellum} mode="light" copy={async () => true} {...more}>{ui}</DesignSystem>);
const by = (name: string | RegExp) => screen.getByRole('button', { name });
const pass = async (ms: number) => { await act(async () => { await vi.advanceTimersByTimeAsync(ms); }); };
const fake = () => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
const learning = { label: 'Mistakes', summary: 'They fell from 61 to 4', at: rounds, lines: [{ name: 'Mistakes', values: mistakes }], stops: wrote };

describe('pictures that explain, in an app', () => {
  const each: Record<string, ReactNode> = {
            LineChart: <LineChart {...learning} />,
  };
  it.each(Object.entries(each))('%s draws in light, in dark and with nothing moving', (_, ui) => {
    for (const more of [{}, { mode: 'dark' }, { reducedMotion: true }]) { const { container, unmount } = show(ui, more); expect(container.ownerDocument.body.innerHTML.length).toBeGreaterThan(80); unmount(); }
  });
  it.each([['LineChart', <LineChart {...learning} />]])('%s plays once and comes to rest', async (_, ui) => {
    fake();
    show(ui);
    fireEvent.click(by(/^Play/));
    await pass(300);
    expect(by(/^Pause/)).toBeTruthy();
    await pass(60000);
    expect(by(/^Play/)).toBeTruthy();
  });
        it('goes to a stop', () => { show(<LineChart {...learning} />); fireEvent.click(by('Before')); expect(screen.getAllByText('Before').length).toBe(2); expect(screen.getByText('61')).toBeTruthy(); });
  });
