import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BarChart, DesignSystem, DonutChart, Gauge, LineChart, MetricCard, Slider, Sparkline, SplitBar, } from '../components/index.native';
import { mixed } from '../components/shared/theme.native';
import { vellum } from '../dist/vellum.native';

afterEach(cleanup);
const show = (ui: ReactNode, more: object = {}) => render(<DesignSystem theme={vellum} mode="light" {...more}>{ui}</DesignSystem>);
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const at = ['January', 'February', 'March', 'April'];
const words = { label: 'Sales each month', summary: 'Derby passed Matlock in March' };
const lines = [{ name: 'Derby', values: [10, 20, 30, 40] }, { name: 'Matlock', values: [25, null, 24, 26] }];
const parts = [{ name: 'Wages', value: 30 }, { name: 'Materials', value: 60 }, { name: 'Vans', value: 10 }];
const none = () => {};

describe('charts', () => {
    it('says each figure', () => {
    show(<LineChart {...words} at={at} lines={lines} />);
    expect(screen.getByLabelText(words.label).getAttribute('aria-label')).toBe(words.label);
    expect(screen.getByLabelText(`${words.label}. ${words.summary}`)).toBeTruthy();
  });
  it('puts a line away, and shows a table', () => {
    show(<LineChart {...words} at={at} lines={lines} />);
    const derby = () => screen.getByRole('switch', { name: 'Derby' });
    expect(derby().getAttribute('aria-checked')).not.toBe('false');
    fireEvent.click(derby());
    press('Show as a table');
    expect(screen.getByLabelText('February, Derby 20, Matlock Not known')).toBeTruthy();
  });
      it('waits, and says when there is nothing', () => {
    show(<><BarChart {...words} at={at} bars={[]} loading /><BarChart {...words} at={[]} bars={[]} empty="No sales yet." /></>);
    expect(screen.getByLabelText(`Loading ${words.label}`)).toBeTruthy();
    expect(screen.getByText('No sales yet.')).toBeTruthy();
  });
  it('pauses a live figure, and draws a spread', () => {
    const pause = vi.fn();
    const { rerender } = show(<MetricCard label="Orders" value="12" live={{ since: '14:32', onPause: pause }} />);
    press(/Pause/);
    expect(pause).toHaveBeenCalledWith(true);
    const again = (value: string) => rerender(<DesignSystem theme={vellum} mode="light"><MetricCard label="Orders" value={value} live={{ since: '14:40', paused: true, onPause: pause }} /></DesignSystem>);
    again('19');
    expect(screen.getByLabelText('Orders, 12, paused at 14:32')).toBeTruthy();
    cleanup();
    show(<Slider label="Price" value={[20, 60]} onChange={none} spread={[1, 4, 2]} hint="7 homes" />);
    expect(screen.getByText('7 homes')).toBeTruthy();
  });
  it('mixes two colours', () => { expect(mixed('#ffffff', '#000000', 0.5)).toBe('#808080'); });
});
