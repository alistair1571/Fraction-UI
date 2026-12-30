import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { globSync, readFileSync } from 'node:fs';
import { scaleOf, spotIn } from '../components/shared/field.web';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { burst, marks } from '../components/button/button.props';
import { leans } from '../components/card/card.props';
import { calledOf, coverAt, coverFirst } from '../components/carousel/carousel.props';
import { halves } from '../components/hero/hero.props';
import { Button, Card, Carousel, DesignSystem, Hero, ProductCard, Spoiler, Stack, Text, } from '../components/index';
import { dustOver, nameOf } from '../components/spoiler/spoiler.props';
import { mug } from '../site/shop';
import { vase as front } from '../site/shop';

beforeAll(() => { globalThis.CSS ??= { escape: (x: string) => x } as never; window.PointerEvent ??= class extends MouseEvent { pointerId = 1; } as never; HTMLDialogElement.prototype.showModal ??= function show() { this.open = true; }; HTMLDialogElement.prototype.close ??= function shut() { this.open = false; }; });
const problems = vi.spyOn(console, 'error');
afterEach(() => { vi.useRealTimers(); cleanup(); const calls = problems.mock.calls.map((c) => String(c[0])).filter((x) => !/Not implemented/.test(x)); problems.mockClear(); expect(calls).toEqual([]); });
const none = () => {};
const by = (name: string | RegExp) => screen.getByRole('button', { name });
const title = <Text kind="display" level={1} align="center">Printed by hand in Leith</Text>;
const pay = { amount: '£49.95', to: 'Staithe Pottery', card: <p>Fields</p>, onPay: async () => 'unknown' as const, onCheck: async () => 'unknown' as const };
const house = { title: 'A house that opens to the sea', text: 'Four rooms in Staithes.', action: <Button label="Ask for dates" href="#dates" />, inside: { label: 'Look inside', picture: <img src={front} alt="The front room" /> } };
const gull = { name: 'Gull mug', href: '#gull', price: '£18', picture: { src: mug, alt: 'A white mug' } };

describe('showpieces', () => {
  const each: Record<string, ReactNode> = {
    ...Object.fromEntries((['dots', 'well', 'hole', 'eclipse', 'ink'] as const).map((look) => [`Backdrop, ${look}`, ])),
                    Spoiler: <Text>He was <Spoiler about="How the film ends">his own brother</Spoiler>.</Text>, 'Spoiler, block': <Spoiler block about="The kitchen"><img src={mug} alt="A kitchen" /></Spoiler>, 'Spoiler, shown': <Text>He was <Spoiler shown about="How the film ends">his own brother</Spoiler>.</Text>,
    'Stack, rise': <Stack gap="group" rise><Text>One</Text></Stack>, 'Hero, inside': <Hero {...house} />, 'Carousel, covers, loading': <Carousel label="Records" show="covers" loading>{null}</Carousel>,
    'ProductCard, basket': <ProductCard {...gull} count={0} onAdd={none} basket="bag" />, 'Button, celebrate': <Button label="Send" doneLabel="Sent" celebrate onPress={none} />, 'Card, shine': <Card title="Friend of the pier" shine><Text>Number 118</Text></Card>,
  };
  it.each(Object.entries(each))('%s has no accessibility faults', async (_, ui) => {
    const { container } = render(<main>{ui}</main>);
    await act(async () => { await new Promise((done) => { setTimeout(done, 40); }); });
    const { violations } = await axe.run(container, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
    expect(violations.map((v) => `${v.id}: ${v.nodes[0]!.html.slice(0, 160)}`)).toEqual([]);
  });
  it.each(Object.entries(each))('%s can be drawn on a server', (_, ui) => { expect(typeof renderToString(ui)).toBe('string'); });
});







describe('Spoiler', () => {
  it('keeps the words from a screen reader until they are shown', async () => {
    const user = userEvent.setup();
    render(<Text>He was <Spoiler about="How the film ends">his own brother</Spoiler>.</Text>);
    const it = by('Show how the film ends');
    expect(within(it).getByText('his own brother').getAttribute('aria-hidden')).toBe('true');
    it.focus(); await user.keyboard('{Enter}');
    expect(by(/his own brother/)).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('his own brother');
  });
  it('covers a picture', () => { const onShown = vi.fn(); render(<Spoiler block about="The kitchen" onShown={onShown}><img src={mug} alt="A green kitchen" /></Spoiler>); expect(screen.queryByRole('img')).toBeNull(); fireEvent.click(by('Show the kitchen')); expect(onShown).toHaveBeenCalledWith(true); expect(screen.getByRole('img', { name: 'A green kitchen' })).toBeTruthy(); expect(by('Hide the kitchen')).toBeTruthy(); });
  it('names itself, and lays the same dust each time', () => { expect(nameOf('How it ends', false)).toBe('Show how it ends'); const at = [{ x: 0, y: 0, w: 60, h: 20 }]; expect(dustOver(at, false, () => 0.5)).toEqual(dustOver(at, false, () => 0.5)); });
});

describe('what built components gained', () => {
  it('Stack: only what is added rises', () => {
    const ran = vi.fn(() => ({ effect: { updateTiming: none }, finished: Promise.resolve(), cancel: none }));
    const had = Element.prototype.animate, css = document.createElement('style');
    css.textContent = '* { --motion-move: 500ms ease; --motion-enter-small: 250ms ease; }';
    document.head.append(css);
    Element.prototype.animate = ran as never;
    try {
      const Row = ({ n }: { n: number }) => <Stack gap="group" rise>{Array.from({ length: n }, (_, i) => <p key={i}>{i}</p>)}</Stack>;
      const { rerender } = render(<Row n={2} />);
      expect(ran).not.toHaveBeenCalled();
      rerender(<Row n={4} />);
      expect(ran).toHaveBeenCalledTimes(2);
    } finally { Element.prototype.animate = had; css.remove(); }
  });
  it('Hero: opens and closes, and stays one heading', () => {
    render(<Hero {...house} />);
    expect(screen.getAllByRole('heading', { level: 1 }).map((x) => x.textContent)).toEqual([house.title]);
    expect(screen.queryByRole('img', { name: 'The front room' })).toBeNull();
    fireEvent.click(by('Look inside'));
    expect(screen.getByRole('img', { name: 'The front room' })).toBeTruthy();
    fireEvent.click(by('Close'));
    expect(screen.queryByRole('img', { name: 'The front room' })).toBeNull();
    expect(halves('A house that opens to the sea')).toEqual(['A house that', 'opens to the sea']);
    expect(halves('Lamps\nfor dark houses')).toEqual(['Lamps', 'for dark houses']); expect(halves('Lamps')).toEqual(['Lamps', '']);
  });
      it('ProductCard: says in words that it was added when the basket is out of sight, and says nothing when it was not', async () => {
    const Shop = ({ ok }: { ok: boolean }) => { const [n, set] = useState(0); return <DesignSystem><ProductCard {...gull} count={n} onAdd={async (c) => { if (ok) set(c); return ok; }} basket="bag" /></DesignSystem>; };
    const { unmount } = render(<Shop ok />);
    await act(async () => { fireEvent.click(by(/^Add/)); });
    expect(screen.getAllByText('Gull mug is in the basket').length).toBeGreaterThan(0);
    unmount();
    render(<Shop ok={false} />);
    await act(async () => { fireEvent.click(by(/^Add/)); });
    expect(screen.queryByText('Gull mug is in the basket')).toBeNull();
  });
  it('Button: marks go all round, and further than its edge', () => { const all = burst(120, 40, () => 0.5); expect(all).toHaveLength(marks); expect(all.filter((m) => m.by.x > 1).length).toBe(all.filter((m) => m.by.x < -1).length); for (const m of all) expect(Math.hypot(m.by.x, m.by.y)).toBeGreaterThanOrEqual(26); });
  it('Card: leans 8 degrees at most, and lies flat in the middle', () => { expect(leans(1, 0.5)).toEqual({ across: 8, down: 0 }); expect(leans(0.5, 0)).toEqual({ across: 0, down: 7 }); });
});

describe('drawn smaller than its own size', () => {
  it('finds the pointer in its own pixels', () => {
    const el = document.createElement('div');
    Object.defineProperty(el, 'offsetWidth', { value: 1000 });
    el.getBoundingClientRect = () => new DOMRect(100, 50, 500, 300);
    expect(scaleOf(el)).toBe(0.5);
    expect(spotIn(el, { clientX: 350, clientY: 100 })).toEqual({ x: 500, y: 100 });
  });
  it('is one to one where nothing has a size', () => { expect(scaleOf(document.createElement('div'))).toBe(1); });
});

it('no gradient has a size that a browser drops: max() with a percentage in it', () => {
  const found = globSync('components/**/*.css').filter((f) => /radial-gradient\(\s*(?:max|min|clamp)\([^)]*%/.test(readFileSync(f, 'utf8')));
  expect(found).toEqual([]);
});
