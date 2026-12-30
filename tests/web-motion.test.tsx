import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { answerOf, holdFor } from '../components/button/button.props';
import { Button, FeedbackButton, Icon, IconButton, Input, List, ListRow, Progress, PullToRefresh, SegmentedControl, SelectionBar, Sheet, Skeleton, Text } from '../components/index';
import { enough, give, wordsAt } from '../components/pull-to-refresh/pull-to-refresh.props';
import { saidOf } from '../components/selection-bar/selection-bar.props';
import { curveOf } from '../components/shared/curve';
import { pairsOf, plainOf, rolls, wayOf } from '../components/shared/same-letters';
import { turnOf } from '../components/shared/turn-lines';

beforeAll(() => {
  window.PointerEvent ??= class extends MouseEvent { pointerId = 1; } as never;
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
});
const problems = vi.spyOn(console, 'error');
afterEach(() => { vi.useRealTimers(); cleanup(); const calls = problems.mock.calls.map((c) => String(c[0])).filter((x) => !/Not implemented/.test(x)); problems.mockClear(); expect(calls).toEqual([]); });
const none = () => {};
const by = (name: string | RegExp) => screen.getByRole('button', { name });
const acts = [{ label: 'Share', onPress: none }, { label: 'Delete', icon: 'delete' as const, tone: 'negative' as const, onPress: none }];
const rows = <List label="Orders"><ListRow title="Ada Marlow" value="£48.00" /></List>;
const Search = ({ start = '' }) => { const [v, set] = useState(start); return <Input type="search" folds label="Search orders" value={v} onChange={set} />; };

describe('motion on what is built', () => {
  const each: Record<string, ReactNode> = {
    'Button that asks': <Button label="Remove" about="Ada" confirm="ask" question="Remove Ada?" onPress={none} />, 'Button held': <Button label="Hold to close the account" confirm="hold" question="Close the account?" doneLabel="Closed" onPress={none} />,
    'Button slid': <Button label="Slide to pay £480" confirm="slide" question="Pay £480?" doneLabel="Paid" onPress={none} />, 'Text that rolls': <Text whenChanged="roll">£12.40</Text>, 'Text by lines': <Text kind="title" level={1} whenChanged="lines">What should we call you?</Text>,
    'IconButton with two icons': <IconButton icon="unlock" selectedIcon="lock" selected label="Lock this price" onPress={none} />, 'Progress mark': <Progress look="mark" label="Checking" />, 'Progress done': <Progress look="mark" label="Checked" result="done" />, 'Progress words': <Progress look="words" label="Reading" />,
    Skeleton: <Skeleton label="Loading orders" ready={false}>{rows}</Skeleton>, Input: <Search />,
    FeedbackButton: <FeedbackButton label="Give feedback" question="What were you looking for?" onSend={async () => true} />, SelectionBar: <SelectionBar count={2} actions={acts} onClear={none} />, PullToRefresh: <PullToRefresh onRefresh={async () => 0} updated="2026-06-14T09:14:00">{rows}</PullToRefresh>,
  };
  it.each(Object.entries(each))('%s has no accessibility faults', async (_, ui) => {
    const { container } = render(<main>{ui}</main>);
    await act(async () => { await new Promise((done) => { setTimeout(done, 40); }); });
    const { violations } = await axe.run(container, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
    expect(violations.map((v) => `${v.id}: ${v.nodes[0]!.html.slice(0, 160)}`)).toEqual([]);
  });
  it.each(Object.entries(each))('%s can be drawn on a server', (_, ui) => { expect(typeof renderToString(ui)).toBe('string'); });
});

describe('words that change', () => {
  it('counts figures from the end, so the units stay the units', () => {
    expect(pairsOf('£9', '£12')).toEqual([0, -1, -1]);
    expect(pairsOf('48.00', '148.00')).toEqual([-1, 0, 1, 2, 3, 4]);
  });
  it('keeps the letters that two short words share', () => expect(pairsOf('Follow', 'Following').slice(0, 6)).toEqual([0, 1, 2, 3, 4, 5]));
  it('goes up for more and down for less', () => { expect(wayOf('£9', '£12', 1)).toBe(1); expect(wayOf('£1,200', '£900', 1)).toBe(-1); });
  it('leaves long sentences alone', () => { expect(rolls('Draft', 'Sent')).toBe(true); expect(rolls('The van has left', 'The van is here')).toBe(false); });
  it('only knows plain words', () => { expect(plainOf(['£', 12])).toBe('£12'); expect(plainOf(<b>12</b>)).toBeUndefined(); });
  it('shows the new words at once, whatever moves', () => {
    const { rerender, container } = render(<Text whenChanged="roll">£9</Text>);
    rerender(<Text whenChanged="roll">£12</Text>);
    expect(container.textContent).toBe('£12');
  });
  it('gives a button its new label without making a new button', () => {
    const { rerender } = render(<Button label="Continue" onPress={none} />);
    const was = by('Continue');
    rerender(<Button label="Pay £48.00" onPress={none} />);
    expect(by('Pay £48.00')).toBe(was);
  });
  it('starts and ends a curve where it should', () => { const f = curveOf([0.2, 0, 0, 1]); expect(f(0)).toBe(0); expect(f(1)).toBe(1); expect(f(0.5)).toBeGreaterThan(0.5); });
});

describe('icons that turn', () => {
  it('knows which share their lines, both ways', () => { expect(turnOf('menu', 'close')).toBeTruthy(); expect(turnOf('close', 'menu')).toBeTruthy(); expect(turnOf('menu', 'send')).toBeUndefined(); });
  it('ends on the icon it was asked for', async () => {
    const { container, rerender } = render(<Icon name="play" />);
    rerender(<Icon name="pause" />);
    const plain = render(<Icon name="pause" />).container.querySelector('svg')!.innerHTML;
    await waitFor(() => expect(container.querySelector('svg')!.innerHTML).toBe(plain));
  });
});

describe('a button that asks first', () => {
  it('names the answer from the label', () => { expect(answerOf('Hold to close the account')).toBe('Close the account'); expect(answerOf('Remove')).toBe('Remove'); });
  it('opens on Cancel, and Escape goes back to the button', async () => {
    const go = vi.fn();
    render(<Button label="Remove" about="Ada" confirm="ask" question="Remove Ada?" onPress={go} />);
    fireEvent.click(by('Remove, Ada'));
    expect(go).not.toHaveBeenCalled();
    const asked = screen.getByRole('group', { name: 'Remove Ada?' });
    expect(document.activeElement).toBe(within(asked).getByRole('button', { name: 'Cancel' }));
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    await waitFor(() => expect(document.activeElement).toBe(by('Remove, Ada')));
    expect(go).not.toHaveBeenCalled();
  });
  it('goes ahead on the answer', () => {
    const go = vi.fn();
    render(<Button label="Remove" confirm="ask" question="Remove Ada?" onPress={go} />);
    fireEvent.click(by('Remove'));
    fireEvent.click(within(screen.getByRole('group')).getByRole('button', { name: 'Remove' }));
    expect(go).toHaveBeenCalledTimes(1);
  });
  it('goes ahead when it was held for long enough, and not before', () => {
    vi.useFakeTimers();
    const go = vi.fn();
    render(<Button label="Hold to close" confirm="hold" question="Close?" onPress={go} />);
    const b = by('Hold to close');
    fireEvent.pointerDown(b, { button: 0 });
    act(() => { vi.advanceTimersByTime(holdFor / 2); });
    fireEvent.pointerUp(b);
    act(() => { vi.advanceTimersByTime(holdFor); });
    expect(go).not.toHaveBeenCalled();
    fireEvent.pointerDown(b, { button: 0 });
    act(() => { vi.advanceTimersByTime(holdFor + 10); });
    expect(go).toHaveBeenCalledTimes(1);
  });
  it.each(['hold', 'slide'] as const)('nobody has to %s: a key opens the question', (confirm) => {
    const go = vi.fn();
    render(<Button label={`${confirm} to pay £480`} confirm={confirm} question="Pay £480?" onPress={go} />);
    fireEvent.click(screen.getByRole('button'), { detail: 0 });
    fireEvent.click(within(screen.getByRole('group', { name: 'Pay £480?' })).getByRole('button', { name: 'Pay £480' }));
    expect(go).toHaveBeenCalledTimes(1);
  });
});

describe('loading, choosing and searching', () => {
  it('says that it is busy, then hands over the content', () => {
    const { container, rerender } = render(<Skeleton label="Loading orders" ready={false}>{rows}</Skeleton>);
    expect(container.querySelector('[aria-busy="true"]')).toBeTruthy();
    rerender(<Skeleton label="Loading orders" ready>{rows}</Skeleton>);
    expect(screen.getByText('Ada Marlow')).toBeTruthy();
    expect(container.querySelector('[aria-busy="true"]')).toBeNull();
  });
    it('says so when an icon is missing', () => {
    render(<SegmentedControl label="View" labels="chosen" value="a" onChange={none} options={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]} />);
    expect(problems.mock.calls[0]![0]).toMatch(/needs an icon/);
    problems.mockClear();
  });
  it('opens a search, and Escape empties it before it folds', async () => {
    render(<Search />);
    await userEvent.click(by('Search orders'));
    const field = screen.getByRole('searchbox');
    expect(document.activeElement).toBe(field);
    await userEvent.type(field, 'ada');
    await userEvent.keyboard('{Escape}');
    expect(field).toHaveProperty('value', '');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(document.activeElement).toBe(by('Search orders')));
  });
  it('opens with /, but not while somebody types', async () => {
    render(<><textarea aria-label="Note" /><Search /></>);
    await userEvent.type(screen.getByLabelText('Note'), '/');
    expect(document.activeElement).toBe(screen.getByLabelText('Note'));
    act(() => (document.activeElement as HTMLElement).blur());
    await userEvent.keyboard('/');
    expect(document.activeElement).toBe(screen.getByRole('searchbox'));
  });
  it('sets the first sheet back while a second is open', () => {
    const Two = ({ second }: { second: boolean }) => <Sheet title="Order 214" open onClose={none}><p>Oak shelf</p><Sheet title="New customer" open={second} onClose={none}><p>Name</p></Sheet></Sheet>;
    const { rerender } = render(<Two second />);
    expect(document.querySelectorAll('.ds-sheet[data-back]')).toHaveLength(1);
    rerender(<Two second={false} />);
    expect(document.querySelectorAll('.ds-sheet[data-back]')).toHaveLength(0);
  });
});

describe('Feedback Button', () => {
  const open = () => fireEvent.click(by('Give feedback'));
  it('asks for a few words before it sends', async () => {
    const send = vi.fn(async () => true);
    render(<FeedbackButton label="Give feedback" question="What were you looking for?" onSend={send} />);
    open();
    await userEvent.click(by('Send'));
    expect(send).not.toHaveBeenCalled();
    expect(screen.getByText('Write a few words first')).toBeTruthy();
    await userEvent.type(screen.getByRole('textbox'), 'Opening hours');
    await userEvent.click(by('Send'));
    expect(send).toHaveBeenCalledWith({ text: 'Opening hours' });
    await waitFor(() => expect(screen.getAllByText('Thank you').length).toBeGreaterThan(0));
  });
  it('keeps the words when it fails', async () => {
    render(<FeedbackButton label="Give feedback" question="What were you looking for?" onSend={async () => { throw new Error('offline'); }} />);
    open();
    await userEvent.type(screen.getByRole('textbox'), 'Prices');
    await userEvent.click(by('Send'));
    expect((await screen.findAllByText('It was not sent. Try again.')).length).toBeGreaterThan(0);
    expect(screen.getByRole('textbox')).toHaveProperty('value', 'Prices');
  });
});

describe('Selection Bar', () => {
  it('says how many, and all of them', () => {
    expect(saidOf({ count: 1, noun: { one: 'photo', many: 'photos' } })).toBe('1 photo chosen');
    expect(saidOf({ count: 48, total: 48 })).toBe('All 48 chosen');
    expect(saidOf({ count: 0 })).toBe('');
  });
  it('is not there until something is chosen', () => { render(<SelectionBar count={0} actions={acts} onClear={none} />); expect(screen.queryByRole('toolbar')).toBeNull(); });
  it('is one stop for Tab, and the arrows move inside it', async () => {
    render(<SelectionBar count={2} actions={acts} onClear={none} />);
    const all = within(screen.getByRole('toolbar', { name: '2 chosen' })).getAllByRole('button');
    expect(all.filter((b) => b.tabIndex === 0)).toHaveLength(1);
    act(() => all[0]!.focus());
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(all[1]);
    await userEvent.keyboard('{End}');
    expect(document.activeElement).toBe(all.at(-1));
  });
  it('clears with Escape, but not while somebody types', () => {
    const clear = vi.fn();
    render(<><input aria-label="Name" /><SelectionBar count={2} actions={acts} onClear={clear} /></>);
    fireEvent.keyDown(screen.getByLabelText('Name'), { key: 'Escape' });
    expect(clear).not.toHaveBeenCalled();
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(clear).toHaveBeenCalledTimes(1);
  });
});

describe('Pull to Refresh', () => {
  it('gives less the further it is pulled', () => { expect(give(0)).toBe(0); expect(give(200) - give(100)).toBeLessThan(give(100)); expect(give(260)).toBeGreaterThan(enough); });
  it('says what came', () => {
    const now = new Date('2026-06-14T09:18:00');
    expect(wordsAt('new', 3, undefined, now)).toBe('3 new');
    expect(wordsAt('none', 0, undefined, now)).toBe('Up to date');
    expect(wordsAt('full', 0, undefined, now)).toBe('Let go to refresh');
    expect(wordsAt('failed', 0, '2026-06-14T09:14:00', now)).toMatch(/^No connection\. Last updated at/);
  });
  it('has a button for those who cannot pull, and fetches once at a time', async () => {
    const get = vi.fn(async () => 2);
    render(<PullToRefresh label="Refresh orders" onRefresh={get}>{rows}</PullToRefresh>);
    fireEvent.click(by('Refresh orders'));
    fireEvent.click(by('Refresh orders'));
    expect(get).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe('2 new'));
  });
  it('says when it could not', async () => {
    render(<PullToRefresh onRefresh={async () => { throw new Error('offline'); }}>{rows}</PullToRefresh>);
    fireEvent.click(by('Refresh'));
    await waitFor(() => expect(screen.getByRole('status').textContent).toMatch(/No connection/));
  });
});
