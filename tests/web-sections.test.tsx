import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import type { ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { addresses, partsOf, when } from '../components/article-text/article-text.props';
import { factsOf } from '../components/article-card/article-card.props';
import { slug } from '../components/shared/slug';
import { Accordion, ArticleCard, ArticleNote, ArticlePicture, ArticleText, Button, CallToAction, Hero, SiteFooter, SiteHeader, } from '../components/index';

let phone = false;
beforeAll(() => {
  window.PointerEvent ??= class extends MouseEvent { pointerId = 1; } as never;
  window.CSS ??= {} as never;
  window.CSS.escape ??= (x: string) => x.replace(/[^\w-]/g, '\\$&');
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
  Element.prototype.scrollIntoView ??= () => {};
  window.matchMedia = ((query: string) => ({ matches: phone && /max-width|width </.test(query), media: query, addEventListener() {}, removeEventListener() {} })) as never;
});
const problems = vi.spyOn(console, 'error');
beforeEach(() => { phone = false; history.replaceState(null, '', '/'); });
afterEach(() => { cleanup(); const calls = problems.mock.calls.map((c) => String(c[0])); problems.mockClear(); expect(calls).toEqual([]); });
const none = () => {};
const yes = async () => true as const;
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

const trial = <Button label="Ask for a trial" href="/trial" />;
const links = [{ label: 'Made for', href: '/for', items: [{ label: 'Cafés', detail: 'By the hour', href: '/for/cafes' }, { label: 'Pubs', detail: 'Sunday roasts', href: '/for/pubs' }] }, { label: 'Prices', href: '/prices' }];
const pounds = (n: number) => `£${Number.isInteger(n) ? n : n.toFixed(2)}`;
const options = [{ name: 'Stall', detail: '£12' }, { name: 'Café', detail: '£29' }, { name: 'Several' }];
const groups = [{ name: 'The list', lines: [{ name: 'Ready by', values: ['06:00', '05:00', '05:00'] }, { name: 'Weather', values: [true, true, true] }] }, { name: 'Help', lines: [{ name: 'Someone to ring', values: [true, true, true] }] }];
const marta = { quote: 'We sold 88.', name: 'Marta Quill', role: 'Owner, Quill’s' };
const tom = { quote: 'An extra hour in bed.', name: 'Tom Harker', role: 'Baker' };
const points = [{ title: 'It reads the till', text: 'Every sale.', picture: <p>Till</p> }, { title: 'It works out the day', text: 'Weather and tide.', picture: <p>List</p> }];
const questions = [{ title: 'Is it ever wrong?', content: 'About one day in nine.' }, { title: 'Can I leave?', content: 'At any time.' }];
const contact = { answers: 'Jo will write back tomorrow.', privacy: 'We use this only to reply.' };
const letters = { title: 'What sold, and why', text: 'One letter a month.', privacy: 'Leave at any time.' };
const picture = { src: '/rain.jpg', alt: 'Whitby in the rain' };
const story = <><p>It rained.<ArticleNote>142 mm in June.</ArticleNote></p><h2>Soup in summer</h2><p>It sold.</p><ArticlePicture {...picture} caption="9 June" /><h3>By the hour</h3><p>At noon.</p><h2>Soup in summer</h2></>;

const each: Record<string, ReactNode> = {
  SiteHeader: <><SiteHeader name="Tidewell" links={links} at="/prices" action={trial} signIn="/in" /><main id="main"><h1>Page</h1></main></>,
  SiteFooter: <><main><h1>Page</h1></main><SiteFooter name="Tidewell" groups={[{ label: 'Help', links: [{ label: 'Questions', href: '/q' }] }]} legal="Tidewell Ltd" legalLinks={[{ label: 'Privacy', href: '/privacy' }]} /></>,
  Hero: <Hero title="Know what to bake" text="It tells a café how much." action={trial} terms="30 days free" picture={<p>List</p>} wash />,
                Questions: <Accordion title="Before you ask" more={<a href="/contact">Ask Jo</a>} find items={questions} />,
  CallToAction: <CallToAction title="Your first list, tomorrow" action={trial} next={['We ring you', 'We connect the till']} panel />,
      ArticleText: <ArticleText title="The wettest June" intro="Thirty days of rain." by={{ name: 'Jo Ferris' }} date="1 July 2026" minutes={6} contents>{story}</ArticleText>,
  ArticleCard: <><ArticleCard title="June" href="/june" date="1 July" about="Story" minutes={6} picture={picture} level={2} /><ArticleCard title="May" href="/may" line read level={2} /></>,
};
describe('every section of a website', () => {
  it.each(Object.keys(each))('%s has no accessibility faults, and renders on a server', async (name) => {
    expect(() => renderToString(each[name])).not.toThrow();
    const whole = name.startsWith('Site');
    const { container } = render(whole ? each[name] : <main>{name === 'Hero' || name === 'ArticleText' ? null : <h1>Page</h1>}{each[name]}</main>);
    const { violations } = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
    expect(violations.map((v) => `${v.id}: ${v.nodes[0]!.html}`)).toEqual([]);
  });
});

describe('SiteHeader', () => {
  const Site = () => <SiteHeader name="Tidewell" links={links} at="/prices" action={trial} signIn="/in" />;
  it('marks this page', () => {
    render(<Site />);
    expect(within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Prices' }).getAttribute('aria-current')).toBe('page');
  });
  it('opens a panel, and closes it with Escape and from outside', async () => {
    render(<Site />);
    const made = button('Made for');
    await userEvent.click(made);
    expect(made.getAttribute('aria-expanded')).toBe('true');
    await userEvent.keyboard('{Escape}');
    expect(made.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(made);
    await userEvent.click(made);
    fireEvent.pointerDown(document.body);
    expect(made.getAttribute('aria-expanded')).toBe('false');
  });
  it('locks the keyboard into the menu of a phone, and gives it back', async () => {
    render(<Site />);
    const burger = button('Menu');
    fireEvent.click(burger);
    expect(burger.getAttribute('aria-expanded')).toBe('true');
    burger.focus();
    fireEvent.keyDown(burger, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).not.toBe(burger);
    fireEvent.keyDown(document.activeElement!, { key: 'Tab' });
    expect(document.activeElement).toBe(burger);
    fireEvent.keyDown(burger, { key: 'Escape' });
    expect(burger.getAttribute('aria-expanded')).toBe('false');
  });
});






describe('ArticleText', () => {
  it('gives every heading an address of its own', () => {
    expect([slug('Soup, and more of it'), slug('Quill’s café'), slug('夏のスープ')]).toEqual(['soup-and-more-of-it', 'quills-cafe', slug('夏のスープ')]);
    const give = addresses(['a']);
    expect([give('A'), give('A'), give('!')]).toEqual(['a-2', 'a-3', 'part']);
    expect(partsOf(story)).toEqual([{ id: 'soup-in-summer', label: 'Soup in summer', under: [{ id: 'by-the-hour', label: 'By the hour' }] }, { id: 'soup-in-summer-2', label: 'Soup in summer' }]);
    expect([when('1 July', 6), when(undefined, 1), when()]).toEqual(['1 July · 6 minutes to read', '1 minute to read', '']);
  });
  it('lists its parts, also when they come as HTML', async () => {
    render(<ArticleText contents><div dangerouslySetInnerHTML={{ __html: '<h2>What we keep</h2><p>Sales.</p><h2>When you leave</h2>' }} /></ArticleText>);
    expect(screen.getByRole('link', { name: 'When you leave' }).getAttribute('href')).toBe('#when-you-leave');
    expect(document.getElementById('when-you-leave')!.tagName).toBe('H2');
  });
  it('ties a number to its note, and never lets it start a line', () => {
    render(<ArticleText>{story}</ArticleText>);
    const number = button('Side note');
    expect(document.getElementById(number.getAttribute('aria-describedby')!)!.textContent).toBe('142 mm in June.');
    expect(number.previousSibling!.textContent).toBe('\u2060');
  });
  it('opens a picture, and puts it back', async () => {
    render(<ArticlePicture {...picture} />);
    const small = button('Open the picture: Whitby in the rain');
    await userEvent.click(small);
    fireEvent.keyDown(screen.getByRole('dialog', { name: 'Whitby in the rain' }), { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull(), { timeout: 2000 });
    expect(document.activeElement).toBe(small);
  });
});

describe('ArticleCard', () => {
  it('says its facts in one line', () => {
    expect([factsOf({ about: 'Story', date: '1 July', minutes: 6 }), factsOf({ minutes: 1 }), factsOf({})]).toEqual(['Story · 1 July · 6 minutes', '1 minute', '']);
  });
});

describe('Accordion as a section of questions', () => {
  it('finds a question by its answer, and says when there is none', async () => {
    render(<Accordion title="Before you ask" more={<a href="/contact">Ask Jo</a>} find items={questions} />);
    type('Find a question', 'nine');
    await waitFor(() => expect(button(/Is it ever wrong/).getAttribute('aria-expanded')).toBe('true'));
    expect(screen.queryByRole('button', { name: /Can I leave/ })).toBeNull();
    type('Find a question', 'parking');
    expect(await screen.findByText(/No question has those words/)).toBeTruthy();
  });
  it('opens the question in the address', async () => {
    render(<Accordion title="Before you ask" items={questions} />);
    const id = slug('Can I leave?');
    act(() => { location.hash = id; window.dispatchEvent(new HashChangeEvent('hashchange')); });
    await waitFor(() => expect(button(/Can I leave/).getAttribute('aria-expanded')).toBe('true'));
  });
});
