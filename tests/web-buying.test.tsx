import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { dateOf, partsOf, spokenLeft } from '../components/countdown/countdown.props';
import { rowsOf } from '../components/shared/photo';
import { Card, Carousel, Countdown, Lightbox, NumberField, PhotoGrid, ProductCard, } from '../components/index';

beforeAll(() => {
  window.PointerEvent ??= class extends MouseEvent { pointerId = 1; } as never;
  window.CSS ??= {} as never;
  window.CSS.escape ??= (x: string) => x.replace(/[^\w-]/g, '\\$&');
  document.elementFromPoint ??= () => null;
  document.elementsFromPoint = () => [];
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
});
const problems = vi.spyOn(console, 'error');
afterEach(() => { vi.useRealTimers(); cleanup(); const calls = problems.mock.calls.map((c) => String(c[0])).filter((x) => !/Not implemented/.test(x)); problems.mockClear(); expect(calls).toEqual([]); });
function Held<T>({ start, children }: { start: T; children: (v: T, set: (v: T) => void) => ReactNode }) { const [v, set] = useState(start); return children(v, set); }
const none = () => {};
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const soon = (seconds: number) => new Date(Date.now() + seconds * 1000).toISOString();
const photos = [{ id: 'a', src: '/a.jpg', alt: 'A mug from the side', width: 800, height: 600 }, { id: 'b', src: '/b.jpg', alt: 'The mug from above', width: 600, height: 800, caption: 'After the second firing' }, { id: 'c', src: '/c.jpg', alt: 'The glaze', width: 900, height: 600 }];
const mug = { id: 'mug', name: 'Gull mug', detail: 'Grey rim', count: 2, price: 18, picture: { src: '/a.jpg', alt: '' } };
const bowl = { id: 'bowl', name: 'Tide bowl', count: 1, price: 28 };
const sums = [{ label: 'Delivery', value: 3.95 }];
const paid = { number: 'ST-2041', with: 'Visa ending 4242' };
const sorts = [{ id: 'adults', label: 'Adults', min: 1 }, { id: 'dogs', label: 'Dogs', max: 2 }];
const towns = async (t: string) => [{ id: 'whitby', label: 'Whitby', detail: 'North Yorkshire' }].filter((x) => x.label.toLowerCase().startsWith(t.toLowerCase()));
const shops = [{ id: 'one', name: 'Staithe Pottery', address: '3 Pier Road', at: [54.48, -0.61] as [number, number], detail: 'Open until 17:00' }, { id: 'two', name: 'The Net Loft', address: '40 West Cliff', at: [54.5, -0.65] as [number, number] }];
const tiles = { light: 'https://m.example/{z}/{x}/{y}.png', dark: 'https://m.example/d/{z}/{x}/{y}.png', credit: 'Map: Example' };
const sheets = [{ src: '/1.png', width: 595, height: 842, words: 'Quote for oak shelves' }, { src: '/2.png', width: 595, height: 842, words: 'Oak brackets, and more oak' }];
const film = { title: 'The harbour', src: '/f.mp4', still: '/f.jpg', seconds: 24, captions: [{ src: '/f.vtt', language: 'en', label: 'English' }] };


describe('pictures', () => {
  it('fills every row without cropping, and leaves none alone at the end', () => {
    const shapes = [[8, 5], [1, 1], [3, 2], [4, 5], [1, 1], [3, 2], [1, 1], [3, 2]].map(([width, height]) => ({ width: width!, height: height! }));
    const rows = rowsOf(shapes, 900, 220, 8);
    expect(rows.flat()).toHaveLength(8);
    for (const row of rows) expect(row.reduce((n, p) => n + p.width, 0) + 8 * (row.length - 1)).toBe(900);
    rows.flat().forEach((p, i) => expect(Math.abs(p.width / p.height - shapes[i]!.width / shapes[i]!.height)).toBeLessThan(0.05));
    expect(rows.at(-1)!.length).toBeGreaterThan(1);
    // One alone is not blown up to the full width.
    expect(rowsOf([{ width: 1, height: 1 }], 900, 220, 8)[0]![0]!.width).toBe(220);
  });
  it('opens a picture, goes on with the keys, and closes', async () => {
    const user = userEvent.setup();
    render(<PhotoGrid label="The studio" pictures={photos} />);
    await user.click(button(/A mug from the side/));
    const box = await screen.findByRole('dialog');
    expect(box.textContent).toMatch(/1 of 3/);
    await user.keyboard('{ArrowRight}');
    await waitFor(() => expect(box.textContent).toMatch(/2 of 3/));
    expect(within(box).getByText('After the second firing')).toBeTruthy();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
  it('chooses some instead of opening them', async () => {
    const choose = vi.fn();
    render(<PhotoGrid label="The studio" pictures={photos} chosen={['a']} onChoose={choose} />);
    fireEvent.click(button(/The glaze/));
    expect(choose).toHaveBeenCalledWith(['a', 'c']);
  });
      it('keeps everything in a carousel readable, and never moves by itself', () => {
    vi.useFakeTimers();
    const moved = vi.fn();
    render(<Carousel label="More pots" onShown={moved}><p>One</p><p>Two</p></Carousel>);
    act(() => { vi.advanceTimersByTime(20000); });
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(moved.mock.calls.every(([i]) => i === 0)).toBe(true);
  });
});


describe('Countdown', () => {
  it('leaves out seconds when it is days away, and says it in words', () => {
    expect(partsOf(9 * 86400 + 3 * 3600 + 5).filter((p) => p.on).map((p) => p.unit)).toEqual(['days', 'hours']);
    expect(partsOf(65).filter((p) => p.on).map((p) => p.value)).toEqual(['00', '01', '05']);
    expect(spokenLeft(3661)).toBe('1 hour 1 minute 1 second');
    expect(dateOf('2027-06-14T10:00:00+01:00', 'en-GB')).toBe('Monday 14 June at 10:00');
  });
  it('ends once, says what is true now, and never starts again', () => {
    vi.useFakeTimers();
    const over = vi.fn();
    render(<Countdown to={soon(3)} label="Tickets go on sale" over="Tickets are on sale" onOver={over} />);
    act(() => { vi.advanceTimersByTime(9000); });
    expect(over).toHaveBeenCalledOnce();
    expect(screen.getAllByText('Tickets are on sale').length).toBeGreaterThan(0);
  });
  it('offers more time only near the end', () => {
    vi.useFakeTimers();
    const more = vi.fn();
    render(<Countdown look="line" to={soon(125)} label="Held" over="Gone" onMore={more} />);
    act(() => { vi.advanceTimersByTime(1000); });
    expect(screen.queryByRole('button', { name: 'More time' })).toBeNull();
    act(() => { vi.advanceTimersByTime(9000); });
    fireEvent.click(button('More time'));
    expect(more).toHaveBeenCalledOnce();
  });
});

describe('buying', () => {
  it('adds one, and goes back when that fails', async () => {
    const add = vi.fn(async () => false);
    render(<ProductCard name="Sourdough" href="/loaf" price="£4.20" picture={{ src: '/a.jpg', alt: '' }} count={0} onAdd={add} />);
    fireEvent.click(button(/^Add/));
    expect(add).toHaveBeenCalledWith(1);
    await waitFor(() => expect(button(/^Add/)).toBeTruthy());
  });
  it('says a lower price as now and was, and does not sell what is gone', () => {
    const { rerender, container } = render(<ProductCard name="Bowl" href="/b" price="£21" was="£28" picture={{ src: '/a.jpg', alt: '' }} />);
    expect(container.textContent).toMatch(/[Nn]ow.*£21.*was.*£28/);
    rerender(<ProductCard name="Bowl" href="/b" price="£28" picture={{ src: '/a.jpg', alt: '' }} soldOut count={0} onAdd={none} />);
    expect(screen.getByText('Sold out')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Add/ })).toBeNull();
    expect(screen.getByRole('link', { name: /Bowl/ })).toBeTruthy();
  });
      });


describe('forms', () => {
          it('opens Add into an amount, and closes it when the last is taken out', async () => {
    render(<Held<number | null> start={0}>{(v, set) => <NumberField label="Loaves" value={v} onChange={set} min={0} add="Add" />}</Held>);
    fireEvent.click(button(/^Add/));
    expect(await screen.findByRole('spinbutton')).toBeTruthy();
    const less = button(/^Take out/);
    fireEvent.pointerDown(less); fireEvent.pointerUp(less);
    expect(await screen.findByRole('button', { name: /^Add/ })).toBeTruthy();
  });
  it('opens a card where it stands', () => {
    render(<Card title="Boiler" more={<p>Fitted in 2019</p>}><p>Serviced</p></Card>);
    const b = button('Boiler');
    expect(b.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(b);
    expect(b.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('Fitted in 2019')).toBeTruthy();
  });
});

