import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState, type ReactNode } from 'react';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { Text as NativeText } from 'react-native';
import { Card, Carousel, Countdown, DesignSystem, Lightbox, NumberField, PhotoGrid, ProductCard, } from '../components/index.native';
import { vellum } from '../dist/vellum.native';

const problems = vi.spyOn(console, 'error');
afterEach(() => { vi.useRealTimers(); cleanup(); const own = problems.mock.calls.map((c) => String(c[0])).filter((x) => /needs a|Pass (pick|copy)|same key|Put DesignSystem|Text strings/.test(x)); problems.mockClear(); expect(own).toEqual([]); });
const wide = (n: number) => { Object.defineProperty(document.documentElement, 'clientWidth', { value: n, configurable: true }); Object.defineProperty(window, 'innerWidth', { value: n, configurable: true }); window.dispatchEvent(new Event('resize')); };
beforeAll(() => wide(390));
afterAll(() => wide(1024));
const none = () => {};
const wrap = (ui: ReactNode, more: object = {}) => <DesignSystem theme={vellum} mode="light" copy={async () => true} {...more}>{ui}</DesignSystem>;
const show = (ui: ReactNode, more: object = {}) => render(wrap(ui, more));
const by = (name: string | RegExp) => screen.getByRole('button', { name });
function Held<T>({ start, children }: { start: T; children: (v: T, set: (v: T) => void) => ReactNode }) { const [v, set] = useState(start); return children(v, set); }
const soon = (seconds: number) => new Date(Date.now() + seconds * 1000).toISOString();
const photos = [{ id: 'a', src: 'https://e.example/a.jpg', alt: 'A mug from the side', width: 800, height: 600 }, { id: 'b', src: 'https://e.example/b.jpg', alt: 'The mug from above', width: 600, height: 800 }];
const mug = { id: 'mug', name: 'Gull mug', count: 2, price: 18 };
const bowl = { id: 'bowl', name: 'Tide bowl', count: 1, price: 28 };
const paid = { number: 'ST-2041', with: 'Visa ending 4242' };
const shops = [{ id: 'one', name: 'Staithe Pottery', address: '3 Pier Road', at: [54.48, -0.61] as [number, number] }, { id: 'two', name: 'The Net Loft', address: '40 West Cliff', at: [54.5, -0.65] as [number, number] }];
const sound = () => ({ play: none, pause: none, seek: none, close: none });
const Film = () => <NativeText>film</NativeText>;

describe('media and buying in an app', () => {
      it('opens a picture from the grid', async () => {
    show(<PhotoGrid label="The studio" pictures={photos} />);
    fireEvent.click(by('A mug from the side'));
    expect(await screen.findByText(/1 of 2/)).toBeTruthy();
  });
    it('counts down once', () => {
    vi.useFakeTimers();
    const over = vi.fn();
    show(<Countdown to={soon(3)} label="Tickets" over="On sale" onOver={over} />);
    act(() => { vi.advanceTimersByTime(9000); });
    expect(over).toHaveBeenCalledOnce();
  });
                it('turns Add into an amount, and opens a card where it stands', async () => {
    show(<><Held<number | null> start={0}>{(v, set) => <NumberField label="Loaves" value={v} onChange={set} min={0} add="Add" />}</Held><Card title="Boiler" more={<NativeText>Fitted in 2019</NativeText>}><NativeText>Serviced</NativeText></Card></>);
    fireEvent.click(by(/^Add/));
    expect(await screen.findByLabelText('Take out Loaves')).toBeTruthy();
    fireEvent.click(by('Boiler'));
    expect(await screen.findByText('Fitted in 2019')).toBeTruthy();
  });
});
