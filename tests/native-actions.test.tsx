import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { AccessibilityInfo } from 'react-native';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AvatarGroup, Button, ButtonGroup, Card, Checkbox, CopyButton, CountBadge, DesignSystem, ExpandableText, HoverCard, IconButton, Kbd, Link, List, ListRow, Menu, Popover, ScrollArea, SplitButton, StatusDot, Text } from '../components/index.native';
import { vellum } from '../dist/vellum.native';

afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); cleanup(); });
const none = () => {};
const show = (ui: React.ReactNode, copy?: (s: string) => unknown) => render(<DesignSystem theme={vellum} mode="light" navigate={none} {...(copy ? { copy } : {})}>{ui}</DesignSystem>);
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const settle = () => act(async () => { for (let i = 0; i < 5; i++) await Promise.resolve(); });
const said = () => vi.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(none);

describe('everyday actions', () => {
  it('Button says that it worked only when told true', async () => {
    const say = said();
    let result: boolean | undefined;
    show(<Button label="Save" doneLabel="Saved" onPress={async () => result} />);
    press('Save');
    await settle();
    expect(say).not.toHaveBeenCalled();
    result = true;
    press('Save');
    await settle();
    expect(say).toHaveBeenCalledWith('Saved');
  });
  it('CopyButton uses the copy function, and is honest without one', async () => {
    const say = said();
    const copy = vi.fn();
    const { unmount } = show(<CopyButton value="NSJ-2207" about="the reference" />, copy);
    press('Copy the reference');
    await settle();
    expect(copy).toHaveBeenCalledWith('NSJ-2207');
    expect(say).toHaveBeenLastCalledWith('Copied');
    unmount();
    const problem = vi.spyOn(console, 'error').mockImplementation(none);
    show(<CopyButton look="icon" value="x" about="the code" />);
    press('Copy the code');
    await settle();
    expect(say).toHaveBeenLastCalledWith('Not copied');
    expect(problem.mock.calls[0]![0]).toContain('Pass copy to DesignSystem');
  });
  it('Popover holds controls, or asks', () => {
    const remove = vi.fn();
    show(<><Popover label="Columns" title="Columns to show"><Checkbox label="Due date" value onChange={none} /></Popover><Popover label="Remove" about="Ada" title="Remove Ada?" action={{ label: 'Remove Ada', onPress: remove }} /></>);
    press('Columns');
    expect(screen.getByRole('heading').textContent).toBe('Columns to show');
    expect(screen.getByRole('checkbox')).toBeTruthy();
    press('Remove, Ada');
    press('Remove Ada');
    expect(remove).toHaveBeenCalledTimes(1);
  });
  it('SplitButton does the usual thing, or one from its list', () => {
    const did = vi.fn();
    show(<SplitButton label="Send" onPress={() => did('now')} moreLabel="More ways" items={[{ label: 'Tomorrow', onPress: () => did('later') }]} />);
    press('Send');
    press('More ways');
    fireEvent.click(screen.getByRole('menuitem', { name: 'Tomorrow' }));
    expect(did.mock.calls).toEqual([['now'], ['later']]);
  });
  it('Menu opens when its row is held, and not from a button in it', () => {
    vi.useFakeTimers();
    show(<Card inset="none"><List label="Sent"><ListRow title="Invoice 1042" trailing={<Menu label="More" about="1042" rightClick items={[{ label: 'Download', onPress: none }]} />} /><ListRow title="Invoice 1041" trailing={<Menu label="More" about="1041" items={[{ label: 'Download', onPress: none }]} />} /></List></Card>);
    const hold = (el: Element) => { fireEvent.mouseDown(el, { button: 0, buttons: 1 }); act(() => { vi.advanceTimersByTime(700); }); fireEvent.mouseUp(el); };
    hold(screen.getByText('Invoice 1041'));
    expect(screen.queryByRole('menuitem')).toBeNull();
    hold(screen.getByText('Invoice 1042'));
    expect(screen.getByRole('menuitem', { name: 'Download' })).toBeTruthy();
  });
  it('draws the rest, each read in words', () => {
    show(
      <>
        <ButtonGroup label="Zoom"><IconButton icon="remove" label="Zoom out" onPress={none} /><IconButton icon="add" label="Zoom in" onPress={none} /></ButtonGroup>
        <HoverCard preview={<Text>Derby</Text>}><Link href="/ada">Ada</Link></HoverCard>
        <AvatarGroup people={['Ada', 'Ben', 'Theo', 'Ines', 'Jo'].map((name) => ({ name }))} />
        <StatusDot label="Online" tone="positive" /><Kbd keys="mod+k" /><Text>Press <Kbd keys="esc" /></Text>
        <ScrollArea label="Activity" height="third"><Text>Row</Text></ScrollArea><ExpandableText about="the notes">Short.</ExpandableText>
        <CountBadge count={120} label="unread messages"><IconButton icon="notifications" label="Inbox" onPress={none} /></CountBadge><CountBadge count={0} label="to approve" />
      </>,
    );
    expect(screen.queryByText('Derby')).toBeNull();
    expect(screen.getByLabelText('Ada, Ben, Theo and 2 others')).toBeTruthy();
    expect(screen.getByLabelText(/K$/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Inbox, 120 unread messages' })).toBeTruthy();
    expect(screen.getByText('99+')).toBeTruthy();
    expect(screen.getByText('Online')).toBeTruthy();
  });
});
