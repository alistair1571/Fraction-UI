import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState, type ReactNode } from 'react';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { Text as NativeText } from 'react-native';
import { Button, DesignSystem, FeedbackButton, Icon, IconButton, Input, List, ListRow, Progress, PullToRefresh, SegmentedControl, SelectionBar, Sheet, Skeleton, Text } from '../components/index.native';
import { vellum } from '../dist/vellum.native';

const problems = vi.spyOn(console, 'error');
afterEach(() => { vi.useRealTimers(); cleanup(); const own = problems.mock.calls.map((c) => String(c[0])).filter((x) => /needs a|Pass (pick|copy)|same key|Put DesignSystem|Text strings|Two Sheets/.test(x)); problems.mockClear(); expect(own).toEqual([]); });
const wide = (n: number) => { Object.defineProperty(document.documentElement, 'clientWidth', { value: n, configurable: true }); Object.defineProperty(window, 'innerWidth', { value: n, configurable: true }); window.dispatchEvent(new Event('resize')); };
beforeAll(() => wide(390));
afterAll(() => wide(1024));
const none = () => {};
const wrap = (ui: ReactNode, more: object = {}) => <DesignSystem theme={vellum} mode="light" copy={async () => true} {...more}>{ui}</DesignSystem>;
const show = (ui: ReactNode, more: object = {}) => render(wrap(ui, more));
const by = (name: string | RegExp) => screen.getByRole('button', { name });
const acts = [{ label: 'Share', onPress: none }, { label: 'Delete', icon: 'delete' as const, tone: 'negative' as const, onPress: none }];
const rows = <List label="Orders"><ListRow title="Ada Marlow" value="£48.00" /></List>;
const Search = () => { const [v, set] = useState(''); return <Input type="search" folds label="Search orders" value={v} onChange={set} />; };

describe('motion in an app', () => {
  const each: Record<string, ReactNode> = {
    asks: <Button label="Remove" confirm="ask" question="Remove Ada?" onPress={none} />, held: <Button label="Hold to close the account" confirm="hold" question="Close the account?" doneLabel="Closed" onPress={none} />, slid: <Button label="Slide to pay £480" confirm="slide" question="Pay £480?" onPress={none} />,
    rolls: <Text whenChanged="roll">£12.40</Text>, lines: <Text kind="title" level={1} whenChanged="lines">What should we call you?</Text>, 'two icons': <IconButton icon="unlock" selectedIcon="lock" selected label="Lock this price" onPress={none} />,
    mark: <Progress look="mark" label="Checking" value={3} max={9} amount="3 of 9" />, failed: <Progress look="mark" label="No answer" result="failed" />, words: <Progress look="words" label="Reading" />, Skeleton: <Skeleton label="Loading orders" ready={false}>{rows}</Skeleton>,
    Input: <Search />, FeedbackButton: <FeedbackButton label="Give feedback" question="What were you looking for?" onSend={async () => true} />,
    SelectionBar: <SelectionBar count={2} actions={acts} onClear={none} />, within: <SelectionBar within count={2} total={8} onAll={none} actions={acts} onClear={none} />, PullToRefresh: <PullToRefresh onRefresh={async () => 0}>{rows}</PullToRefresh>,
    Sheets: <Sheet title="Order 214" open onClose={none}><Sheet title="New customer" open onClose={none}><NativeText>Name</NativeText></Sheet></Sheet>,
  };
  it.each(Object.entries(each))('%s draws in light, in dark and with nothing moving', (_, ui) => {
    for (const more of [{}, { mode: 'dark' }, { reducedMotion: true }]) { const { container, unmount } = show(ui, more); expect(container.ownerDocument.body.innerHTML.length).toBeGreaterThan(80); unmount(); }
  });
  it('shows the new words in the end', async () => {
    const { container, rerender } = show(<Text whenChanged="roll">£9</Text>);
    rerender(wrap(<Text whenChanged="roll">£12</Text>));
    await waitFor(() => expect(container.textContent).toBe('£12'), { timeout: 2000 });
  });
  it('turns one icon into another without a fault', () => {
    const { rerender, container } = show(<Icon name="menu" />);
    rerender(wrap(<Icon name="close" />));
    expect(container.querySelector('svg')).toBeTruthy();
  });
  it('asks before it goes ahead', async () => {
    const go = vi.fn();
    show(<Button label="Remove" confirm="ask" question="Remove Ada?" onPress={go} />);
    fireEvent.click(by('Remove'));
    expect(await screen.findByText('Remove Ada?')).toBeTruthy();
    expect(go).not.toHaveBeenCalled();
    fireEvent.click(screen.getAllByRole('button', { name: 'Remove' }).at(-1)!);
    expect(go).toHaveBeenCalledTimes(1);
  });
  it('hands over the content when it is ready', () => {
    const { rerender } = show(<Skeleton label="Loading orders" ready={false}>{rows}</Skeleton>);
    rerender(wrap(<Skeleton label="Loading orders" ready>{rows}</Skeleton>));
    expect(screen.getByText('Ada Marlow')).toBeTruthy();
  });
    it('sends feedback, and says thank you', async () => {
    const send = vi.fn(async () => true);
    show(<FeedbackButton label="Give feedback" question="What were you looking for?" onSend={send} />);
    fireEvent.click(by('Give feedback'));
    fireEvent.change(await screen.findByRole('textbox'), { target: { value: 'Opening hours' } });
    fireEvent.click(by('Send'));
    expect(send).toHaveBeenCalledWith({ text: 'Opening hours' });
    expect(await screen.findByText('Thank you')).toBeTruthy();
  });
  it('clears the choice, and is not there without one', async () => {
    const clear = vi.fn();
    const { rerender } = show(<SelectionBar count={2} actions={acts} onClear={clear} />);
    fireEvent.click(by('Clear the choice'));
    expect(clear).toHaveBeenCalledTimes(1);
    rerender(wrap(<SelectionBar count={0} actions={acts} onClear={clear} />));
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Clear the choice' })).toBeNull(), { timeout: 2000 });
  });
  it('does not fetch by itself', () => { const get = vi.fn(async () => 0); show(<PullToRefresh onRefresh={get}>{rows}</PullToRefresh>); act(none); expect(get).not.toHaveBeenCalled(); });
});
