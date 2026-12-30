import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { averageOf, part } from '../components/rating/rating.props';
import { parts, whole } from '../components/shared/named';
import { AvatarGroup, EmojiPicker, FormField, Input, PromptBox, Rating, Reactions, StatusDot, type PickedFile } from '../components/index';

beforeAll(() => {
  window.PointerEvent ??= class extends MouseEvent { pointerId = 1; } as never;
  window.CSS ??= {} as never;
  window.CSS.escape ??= (x: string) => x.replace(/[^\w-]/g, '\\$&');
  document.hasFocus = () => true;
  document.elementFromPoint ??= () => null;
  document.elementsFromPoint = () => [];
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
});
// jsdom has no layout, no canvas and no scrolling, and says so.
const problems = vi.spyOn(console, 'error');
afterEach(() => { vi.useRealTimers(); cleanup(); const calls = problems.mock.calls.map((c) => String(c[0])).filter((x) => !/Not implemented/.test(x)); problems.mockClear(); expect(calls).toEqual([]); });
function Held<T>({ start, children }: { start: T; children: (v: T, set: (v: T) => void) => ReactNode }) { const [v, set] = useState(start); return children(v, set); }
const none = () => {};
const yes = async () => true as const;
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const ago = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString();
const team = [{ id: 'asha', name: 'Asha Rao' }, { id: 'tom', name: 'Tom Hale' }];
const both = [{ id: 'me', name: 'Ada Marlow' }, ...team];
const said = [{ id: 'a', by: { name: 'Asha Rao' }, text: 'Can the sink move?', at: ago(90) }, { id: 'b', by: { name: 'Ada Marlow' }, mine: true, text: 'It can.', at: ago(50), to: 'a' }];
const roles = [{ value: 'see', label: 'Can see', detail: 'Open it' }, { value: 'edit', label: 'Can edit', detail: 'Change it' }];
const people = [{ id: 'ada', name: 'Ada Marlow', email: 'ada@marlow.example', role: 'edit', owner: true, me: true }, { id: 'tom', name: 'Tom Hale', email: 'tom@halebuilders.com', role: 'see' }];
const given = [{ emoji: '👍', names: ['Asha Rao'], mine: true }];
/** A microphone made of numbers. */



describe('PromptBox', () => {
  const Box = ({ send, ...rest }: { send: () => Promise<boolean | void> } & object) => <Held start="">{(v, set) => <PromptBox label="Message" value={v} onChange={set} onSend={send} {...rest} />}</Held>;
  const field = () => screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Message' });
  it('sends with Enter, starts a line with Shift, and empties at once', async () => {
    const send = vi.fn(async () => true);
    render(<Box send={send} />);
    await userEvent.type(field(), 'One{Shift>}{Enter}{/Shift}two');
    expect(field().value).toBe('One\ntwo');
    await userEvent.keyboard('{Enter}');
    expect(send).toHaveBeenCalledTimes(1);
    expect(field().value).toBe('');
    await userEvent.keyboard('{ArrowUp}');
    expect(field().value).toBe('One\ntwo');
  });
  it('gives the words back when sending fails, with what was typed since', async () => {
    let fail = (_: boolean) => {};
    render(<Box send={() => new Promise<boolean>((done) => { fail = done; })} />);
    await userEvent.type(field(), 'First{Enter}Second');
    await act(async () => fail(false));
    expect(field().value).toContain('First');
    expect(field().value).toContain('Second');
  });
  it('stops an answer, and lets people go on writing', async () => {
    const stop = vi.fn(); const send = vi.fn(async () => true);
    render(<Box send={send} answering onStop={stop} />);
    await userEvent.type(field(), 'Next{Enter}');
    expect(send).not.toHaveBeenCalled();
    expect(field().value).toBe('Next');
    await userEvent.click(button('Stop'));
    expect(stop).toHaveBeenCalledTimes(1);
  });
  it('waits for files, then goes by itself', async () => {
    const send = vi.fn(async () => true);
    const at = (progress: number) => <PromptBox label="Message" value="Plans" onChange={none} onSend={send} onFiles={none} files={[{ id: 'a', name: 'a.pdf', progress }]} />;
    const { rerender } = render(at(0.4));
    await userEvent.click(button('Send'));
    expect(send).not.toHaveBeenCalled();
    rerender(at(1));
    await waitFor(() => expect(send).toHaveBeenCalledTimes(1));
  });
});

describe('Reactions', () => {
  it('adds yours at once, takes it back, and goes back when it is not saved', async () => {
    let answer = (_: boolean) => {};
    render(<Reactions about="it" given={[{ emoji: '👍', names: ['Tom'] }]} onReact={() => new Promise<boolean>((done) => { answer = done; })} />);
    await userEvent.click(button(/, 1/));
    expect(button(/, 2/).getAttribute('aria-pressed')).toBe('true');
    await act(async () => answer(false));
    expect(button(/, 1/).getAttribute('aria-pressed')).toBe('false');
  });
  it('opens six, and gives one', async () => {
    const react = vi.fn(async () => {});
    render(<Reactions about="it" given={[]} onReact={react} only />);
    await userEvent.click(button('Add a reaction to it'));
    await userEvent.click(within(screen.getByRole('group', { name: 'Reactions' })).getAllByRole('button')[3]!);
    expect(react).toHaveBeenCalledWith('🎉');
  });
});

describe('EmojiPicker', () => {
  it('finds by an everyday word and picks with the keys', async () => {
    const pick = vi.fn();
    render(<EmojiPicker onPick={pick} />);
    await screen.findByRole('grid');
    await userEvent.type(screen.getByRole('searchbox'), 'sad');
    await waitFor(() => expect(screen.getAllByRole('gridcell').length).toBeLessThan(40));
    fireEvent.click(screen.getAllByRole('gridcell')[0]!);
    expect(pick).toHaveBeenCalledTimes(1);
  });
  it('says so when there is none', async () => {
    render(<EmojiPicker onPick={none} />);
    await screen.findByRole('grid');
    await userEvent.type(screen.getByRole('searchbox'), 'mortgage');
    expect((await screen.findAllByText(/No emoji for/)).length).toBeGreaterThan(0);
  });
});


describe('Rating', () => {
  it('gives no average under five people, and never rounds up', () => { expect(averageOf(5, 4)).toBeUndefined(); expect(averageOf(4.38, 218)).toBe('4.3'); expect(part(4.3, 4)).toBeCloseTo(0.3); });
  it('is five radios, and the same star again takes it off', async () => {
    const change = vi.fn();
    render(<Held start={null as number | null}>{(v, set) => <Rating label="Your visit" value={v} onChange={(x) => { change(x); set(x); }} />}</Held>);
    const four = screen.getByRole('radio', { name: '4 stars, Good' });
    await userEvent.click(four);
    await userEvent.click(four);
    expect(change.mock.calls).toEqual([[4], [null]]);
  });
  it('takes its name and its error from a FormField', () => {
    render(<FormField label="How was it?" error="Choose from one to five stars"><Rating label="Your visit" value={null} onChange={none} /></FormField>);
    expect(screen.getByRole('radiogroup', { name: /How was it/ }).getAttribute('aria-invalid')).toBe('true');
  });
});








describe('naming people', () => {
  it('finds names in the words, and takes one out whole', () => {
    expect(parts('Ask @Tom Hale now', team).filter((x) => x.name).map((x) => x.text)).toEqual(['@Tom Hale']);
    expect(whole('Ask @Tom Hale now', 'Ask @Tom Hal now', team)?.text).not.toContain('@Tom');
  });
  it('opens with @, narrows, and Enter puts the name in', async () => {
    const named = vi.fn();
    render(<Held start="">{(v, set) => <Input label="Message" lines={3} value={v} onChange={set} mentions={team} onMentions={named} />}</Held>);
    const box = screen.getByRole<HTMLTextAreaElement>('textbox');
    await userEvent.type(box, 'Ask @to');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    await userEvent.keyboard('{Enter}');
    expect(box.value).toContain('@Tom Hale');
    expect(named).toHaveBeenLastCalledWith(['tom']);
  });
  it('leaves an address alone', async () => {
    render(<Held start="">{(v, set) => <Input label="Message" lines={3} value={v} onChange={set} mentions={team} />}</Held>);
    await userEvent.type(screen.getByRole('textbox'), 'me@to');
    expect(screen.queryAllByRole('option')).toEqual([]);
  });
});

describe('who is here, and how many', () => {
  it('shows nothing for under five, and rounds a large number', () => {
    const { container, rerender } = render(<StatusDot count={3} label="watching" />);
    expect(container.textContent).toBe('');
    rerender(<StatusDot key="b" count={1240} label="watching" />);
    expect(container.textContent).toContain('1.2k');
  });
  it('lists what each person is doing, and goes to them', async () => {
    const go = vi.fn();
    render(<AvatarGroup live people={[{ name: 'Asha Rao', doing: 'Editing Prices', onPress: go }, { name: 'Tom Hale' }]} />);
    await userEvent.click(button(/^Here now/));
    await userEvent.click(button(/Editing Prices/));
    expect(go).toHaveBeenCalledTimes(1);
  });
  it('shows nothing when nobody else is here', () => { const { container } = render(<AvatarGroup live people={[]} />); expect(container.textContent).toBe(''); });
});
