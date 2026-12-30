import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { type ReactNode } from 'react';
import { Text as NativeText } from 'react-native';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { Button, Card, Carousel, DesignSystem, ProductCard, Spoiler, Stack, Text, } from '../components/index.native';
import { vellum } from '../dist/vellum.native';

const problems = vi.spyOn(console, 'error');
afterEach(() => { vi.useRealTimers(); cleanup(); const own = problems.mock.calls.map((c) => String(c[0])).filter((x) => /needs a|same key|Put DesignSystem|Text strings/.test(x)); problems.mockClear(); expect(own).toEqual([]); });
const wide = (n: number) => { Object.defineProperty(document.documentElement, 'clientWidth', { value: n, configurable: true }); Object.defineProperty(window, 'innerWidth', { value: n, configurable: true }); window.dispatchEvent(new Event('resize')); };
beforeAll(() => wide(390));
afterAll(() => wide(1024));
const none = () => {};
const show = (ui: ReactNode, more: object = {}) => render(<DesignSystem theme={vellum} mode="light" navigate={none} {...more}>{ui}</DesignSystem>);
const by = (name: string | RegExp) => screen.getByRole('button', { name });
const src = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
const cards = ['Crab linguine', 'Leek soup', 'Tomato tart', 'Lemon rice'].map((name, i) => ({ id: String(i), name, content: <Text>{`${name}, tonight`}</Text> }));
const pictures = Array.from({ length: 12 }, (_, i) => ({ id: String(i), src: `${src}#${i}`, alt: `Picture ${i}`, width: 600, height: i % 2 ? 800 : 500 }));
const coffee = { title: 'One free coffee', details: [{ label: 'Until', value: '30 June' }], code: { picture: src, text: 'PR 118' } };
const Cover = ({ name }: { name: string }) => <NativeText>{name}</NativeText>;
const pay = { amount: '£49.95', to: 'Staithe Pottery', card: <Text>Fields</Text>, onPay: async () => 'unknown' as const, onCheck: async () => 'unknown' as const };
const gull = { name: 'Gull mug', href: '/gull', price: '£18', picture: { src, alt: 'A white mug' } };

describe('showpieces in an app', () => {
  const each: Record<string, ReactNode> = {
        Spoiler: <Text>He was <Spoiler about="How it ends">his brother</Spoiler>.</Text>, 'Spoiler, block': <Spoiler block about="The kitchen"><Text>Green</Text></Spoiler>,
    'Stack, rise': <Stack gap="group" rise><Text>One</Text></Stack>, 'Carousel, covers': <Carousel label="Records" title="Records" show="covers">{['A', 'B', 'C', 'D', 'E'].map((n) => <Cover key={n} name={n} />)}</Carousel>, 'Carousel, loading': <Carousel label="Records" show="covers" loading>{null}</Carousel>,
    'ProductCard, basket': <ProductCard {...gull} count={0} onAdd={none} basket="bag" />, 'Button, celebrate': <Button label="Send" doneLabel="Sent" celebrate onPress={none} />, 'Card, shine': <Card title="Friend of the pier" shine><Text>Number 118</Text></Card>,
  };
  it.each(Object.entries(each))('%s draws in light, in dark and with nothing moving', (_, ui) => {
    for (const more of [{}, { mode: 'dark' }, { reducedMotion: true }]) { const { container, unmount } = show(ui, more); expect(container.innerHTML.length).toBeGreaterThan(80); unmount(); }
  });
            it('has no hidden words in the page until they are shown', () => { const { container } = show(<Text>He was <Spoiler about="How it ends">his brother</Spoiler>.</Text>); expect(container.textContent).not.toMatch(/brother/); fireEvent.click(by('Show how it ends')); expect(container.textContent).toMatch(/his brother/); });
  it('brings a cover at the side to the middle', () => { show(<Carousel label="Records" show="covers">{['A', 'B', 'C', 'D', 'E'].map((n) => <Cover key={n} name={n} />)}</Carousel>); expect(by('Next. Now 3 of 5')).toBeTruthy(); fireEvent.click(by('Show E')); expect(by('Next. Now 5 of 5')).toBeTruthy(); });
  it('says in words that something was added', async () => { show(<ProductCard {...gull} count={0} onAdd={async () => true} basket="bag" />); await act(async () => { fireEvent.click(by(/^Add/)); }); expect(screen.getAllByText('Gull mug is in the basket').length).toBeGreaterThan(0); });
  });
