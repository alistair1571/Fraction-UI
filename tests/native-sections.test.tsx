import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { Text as NativeText } from 'react-native';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Accordion, ArticleCard, ArticlePicture, ArticleText, Button, DesignSystem, } from '../components/index.native';
import { vellum } from '../dist/vellum.native';

const problems = vi.spyOn(console, 'error');
afterEach(() => { cleanup(); const own = problems.mock.calls.map((c) => String(c[0])).filter((x) => /needs a|same key|Put DesignSystem/.test(x)); problems.mockClear(); expect(own).toEqual([]); });
const none = () => {};
const show = (ui: ReactNode, more: object = {}) => render(<DesignSystem theme={vellum} mode="light" {...more}>{ui}</DesignSystem>);
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const plans = [{ name: 'Stall', for: 'One oven', monthly: 12, yearly: 120, adds: ['The list'], action: <Button label="Try Stall" onPress={none} /> }, { name: 'Café', for: '60 seats', monthly: 29, yearly: 290, adds: ['The till'], action: <Button label="Try Café" onPress={none} /> }];
const contact = { answers: 'Jo will write back tomorrow.', privacy: <NativeText>Only to reply.</NativeText> };

describe('sections in an app', () => {
            it('draws an article, and opens a picture', () => {
    show(<ArticleText title="The wettest June" by={{ name: 'Jo Ferris' }} date="1 July 2026" minutes={6}><ArticlePicture src="/rain.jpg" alt="Whitby in the rain" caption="9 June" /></ArticleText>);
    expect(screen.getByText('The wettest June')).toBeTruthy();
    expect(screen.getByLabelText('Whitby in the rain')).toBeTruthy();
  });
  it('reads a card as one link and goes there', () => {
    const navigate = vi.fn();
    show(<ArticleCard title="June" href="/june" about="Story" date="1 July" minutes={6} read />, { navigate });
    fireEvent.click(screen.getByLabelText('June. read. Story · 1 July · 6 minutes'));
    expect(navigate).toHaveBeenCalledWith('/june', { title: 'June' });
  });
  it('finds a question', () => {
    show(<Accordion title="Before you ask" find items={[{ title: 'Is it ever wrong?', content: 'One day in nine.' }, { title: 'Can I leave?', content: 'At any time.' }]} />);
    type('Find a question', 'parking');
    expect(screen.getByText(/No question has those words/)).toBeTruthy();
  });
});
