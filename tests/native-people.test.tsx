import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState, type ReactNode } from 'react';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { AvatarGroup, DesignSystem, EmojiPicker, Input, PromptBox, Rating, Reactions, StatusDot, } from '../components/index.native';
import { vellum } from '../dist/vellum.native';

const problems = vi.spyOn(console, 'error');
afterEach(() => { vi.useRealTimers(); cleanup(); const own = problems.mock.calls.map((c) => String(c[0])).filter((x) => /needs a|Pass (pick|copy)|same key|Put DesignSystem|Text strings/.test(x)); problems.mockClear(); expect(own).toEqual([]); });
const wide = (n: number) => { Object.defineProperty(document.documentElement, 'clientWidth', { value: n, configurable: true }); Object.defineProperty(window, 'innerWidth', { value: n, configurable: true }); window.dispatchEvent(new Event('resize')); };
beforeAll(() => wide(390));
afterAll(() => wide(1024));
const none = () => {};
const yes = async () => true as const;
const copy = vi.fn(async () => true);
const wrap = (ui: ReactNode, more: object = {}) => <DesignSystem theme={vellum} mode="light" copy={copy} {...more}>{ui}</DesignSystem>;
const show = (ui: ReactNode, more: object = {}) => render(wrap(ui, more));
const by = (name: string | RegExp) => screen.getByRole('button', { name });
function Held<T>({ start, children }: { start: T; children: (v: T, set: (v: T) => void) => ReactNode }) { const [v, set] = useState(start); return children(v, set); }
const ago = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString();
const team = [{ id: 'asha', name: 'Asha Rao' }, { id: 'tom', name: 'Tom Hale' }];
const both = [{ id: 'me', name: 'Ada Marlow' }, ...team];
const talk = [{ id: '1', by: 'asha', text: 'The green is **lighter**.', at: ago(9) }, { id: '2', by: 'me', text: 'Yes please.', at: ago(2) }];
const said = [{ id: 'a', by: { name: 'Asha Rao' }, text: 'Can the sink move?', at: ago(90) }, { id: 'b', by: { name: 'Ada Marlow' }, mine: true, text: 'It can.', at: ago(50), to: 'a' }];

describe('conversations in an app', () => {
        it('sends from the button, and gives the words back when that fails', async () => {
    show(<Held start="">{(v, set) => <PromptBox label="Message" value={v} onChange={set} onSend={async () => false} />}</Held>);
    const box = screen.getByLabelText<HTMLTextAreaElement>('Message');
    fireEvent.change(box, { target: { value: 'Hello' } });
    fireEvent.click(by('Send'));
    await waitFor(() => expect(box.value).toBe('Hello'));
  });
  it('stops an answer, adds files, and puts a starter in the box', async () => {
    const stop = vi.fn(); const files = vi.fn(); const change = vi.fn();
    const { rerender } = show(<PromptBox label="Ask" value="" onChange={change} onSend={yes} onFiles={files} starters={['Who has not paid?']} />, { pick: async () => [{ name: 'a.pdf', uri: 'a' }] });
    fireEvent.click(by('Who has not paid?'));
    expect(change).toHaveBeenCalledWith('Who has not paid?');
    fireEvent.click(by('Add a file'));
    await waitFor(() => expect(files).toHaveBeenCalledWith([{ name: 'a.pdf', uri: 'a' }]));
    rerender(wrap(<PromptBox label="Ask" value="" onChange={change} onSend={yes} answering onStop={stop} />));
    fireEvent.click(by('Stop'));
    expect(stop).toHaveBeenCalledTimes(1);
  });
  it('names people in a message', () => {
    // The grounds behind names are real children on a phone, which react-native-web leaves out, so what is passed on is checked.
    const change = vi.fn();
    show(<Held start="">{(v, set) => <Input label="Message" lines={3} value={v} onChange={(x) => { change(x); set(x); }} mentions={team} />}</Held>);
    const box = screen.getByLabelText<HTMLTextAreaElement>('Message');
    box.focus();
    fireEvent.change(box, { target: { value: 'Ask @to' } });
    box.setSelectionRange(7, 7);
    fireEvent.select(box);
    fireEvent.click(by(/^Tom Hale/));
    expect(change).toHaveBeenLastCalledWith('Ask @Tom Hale ');
  });
    it('gives a reaction, and takes it back', async () => {
    const react = vi.fn(async () => {});
    show(<Reactions about="it" given={[{ emoji: '👍', names: ['Tom'] }]} onReact={react} />);
    fireEvent.click(by(/, 1/));
    expect(by(/, 2/)).toBeTruthy();
    fireEvent.click(by('Add a reaction to it'));
    fireEvent.click(await screen.findByRole('button', { name: /^party|^tada|popper/i }));
    expect(react.mock.calls.map((c) => (c as unknown[])[0])).toEqual(['👍', '🎉']);
  });
  it('finds an emoji', async () => {
    const pick = vi.fn();
    show(<EmojiPicker onPick={pick} tone={0} onTone={none} />);
    fireEvent.change(await screen.findByLabelText('Find an emoji'), { target: { value: 'mortgage' } });
    expect(await screen.findByText('No emoji for “mortgage”')).toBeTruthy();
    expect(screen.getAllByRole('radio')).toHaveLength(6);
  });
});

describe('sharing and rating in an app', () => {
  it('rates, takes it off, and shows no average for a few', () => {
    const change = vi.fn();
    const { rerender } = show(<Rating label="Your visit" value={4} onChange={change} />);
    fireEvent.click(screen.getByRole('radio', { name: '4 stars, Good' }));
    expect(change).toHaveBeenCalledWith(null);
    rerender(wrap(<Rating label="Loaf" value={5} count={2} />));
    expect(screen.getByLabelText('Loaf: 2 reviews')).toBeTruthy();
    rerender(wrap(<Rating label="Loaf" value={4.3} count={218} spread={[6, 9, 21, 60, 122]} />));
    expect(screen.getByLabelText('5 stars: 122')).toBeTruthy();
  });
        });

describe('voices, and who is here', () => {
      it('counts, and lists who is here', async () => {
    show(<><StatusDot count={3} label="few" /><StatusDot count={1240} label="watching" /><AvatarGroup live people={[{ name: 'Asha Rao', doing: 'Editing Prices' }]} /></>);
    expect(screen.queryByText('few')).toBeNull();
    expect(screen.getByLabelText(/1\.2k watching/)).toBeTruthy();
    fireEvent.click(by(/^Here now/));
    expect(await screen.findByLabelText('Asha Rao, Editing Prices')).toBeTruthy();
  });
});
