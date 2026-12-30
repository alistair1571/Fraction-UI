import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState, type ReactNode } from 'react';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { DatePicker, DesignSystem, Input, Slider, TimePicker, } from '../components/index.native';
import { vellum } from '../dist/vellum.native';

const problems = vi.spyOn(console, 'error');
afterEach(() => { cleanup(); const own = problems.mock.calls.map((c) => String(c[0])).filter((x) => /needs a|same key|Put DesignSystem|Text strings|eight things/.test(x)); problems.mockClear(); expect(own).toEqual([]); });
const wide = (n: number) => { Object.defineProperty(document.documentElement, 'clientWidth', { value: n, configurable: true }); Object.defineProperty(window, 'innerWidth', { value: n, configurable: true }); window.dispatchEvent(new Event('resize')); };
beforeAll(() => wide(390));
afterAll(() => wide(1024));
const none = () => {};
const wrap = (ui: ReactNode, more: object = {}) => <DesignSystem theme={vellum} mode="light" copy={async () => true} {...more}>{ui}</DesignSystem>;
const show = (ui: ReactNode, more: object = {}) => render(wrap(ui, more));
const by = (name: string | RegExp) => screen.getByRole('button', { name });
const tone = { label: 'Tone', value: [1, -2] as [number, number], onChange: none, across: ['Formal', 'Friendly'] as [string, string], up: ['Brief', 'Detailed'] as [string, string] };

describe('controls for special work, in an app', () => {
  const each: Record<string, ReactNode> = {
    ruler: <Slider label="Weight" look="ruler" value={72.5} min={40} max={140} step={0.5} onChange={none} />, lens: <Slider label="Price" value={[20, 40]} onChange={none} spread={Array.from({ length: 60 }, (_, i) => i % 9)} lens />, whole: <Slider label="Period" value={[4, 12]} max={52} onChange={none} spread={Array.from({ length: 52 }, (_, i) => i)} whole />,
    line: <Slider label="Sound" value={100} onChange={none} />, scrub: <Input label="Width" type="number" prefix="W" value="320" onChange={none} scrub={{ min: 1, max: 640 }} />, dial: <TimePicker label="Wake me at" value="07:30" onChange={none} dial />, reels: <DatePicker label="Born" value={null} onChange={none} reels />,
      };
  it.each(Object.entries(each))('%s draws in light, in dark and with nothing moving', (_, ui) => {
    for (const more of [{}, { mode: 'dark' }, { reducedMotion: true }]) { const { container, unmount } = show(ui, more); expect(container.ownerDocument.body.innerHTML.length).toBeGreaterThan(80); unmount(); }
  });
  it('opens the clock face, with the hour first', async () => {
    const on = vi.fn();
    show(<TimePicker label="Wake me at" value={null} onChange={on} dial locale="en-US" />);
    fireEvent.click(by('Open clock'));
    expect(await screen.findByLabelText('Hour')).toBeTruthy();
    fireEvent.click(by(/, minute$/));
    expect(screen.getByLabelText('Minute')).toBeTruthy();
    expect(on).not.toHaveBeenCalled();
    fireEvent.click(by('Done'));
    expect(on).toHaveBeenCalledTimes(1);
  });
  it('opens the reels, and sets what is in the band', async () => {
    const on = vi.fn();
    show(<DatePicker label="Born" value={null} onChange={on} reels max="1980-01-01" />);
    fireEvent.click(by('Open date'));
    fireEvent.click(await screen.findByRole('button', { name: 'Done' }));
    expect(on).toHaveBeenLastCalledWith('1980-01-01');
  });
  it('turns to a line that is pressed', async () => {
    const on = vi.fn();
    const Born = () => { const [v, set] = useState<string | null>('1990-01-31'); return <DatePicker label="Born" value={v} onChange={(x) => { on(x); set(x); }} reels />; };
    show(<Born />);
    fireEvent.click(by('Open date'));
    fireEvent.click(await screen.findByText('February'));
    expect(on).toHaveBeenLastCalledWith('1990-02-28');
  });
          });
