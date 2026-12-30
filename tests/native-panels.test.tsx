import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AccessibilityInfo } from 'react-native';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Accordion, Alert, Button, Card, DesignSystem, Dialog, EmptyState, FormField, IconButton, Input, List, ListRow, Menu, Progress, Sheet, Skeleton, Tabs, Text, Tooltip, useToast } from '../components/index.native';
import { vellum } from '../dist/vellum.native';

afterEach(() => { vi.useRealTimers(); cleanup(); });
const go = vi.fn();
const none = () => {};
const show = (ui: React.ReactNode) => render(<DesignSystem theme={vellum} mode="light" navigate={go}>{ui}</DesignSystem>);
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

describe('panels', () => {
  it('choose from a menu, with what destroys last', async () => {
    const chosen = vi.fn();
    show(<Menu label="More" about="invoice 1042" items={[{ label: 'Delete', tone: 'negative', onPress: () => chosen('delete') }, { label: 'Download', onPress: () => chosen('download') }, { label: 'Open', href: '/1042' }, { label: 'Send', disabled: true, detail: 'Paid', onPress: () => chosen('send') }]} />);
    press('More, invoice 1042');
    expect(screen.getByRole('heading').textContent).toBe('Invoice 1042');
    expect(screen.getAllByRole('menuitem').map((x) => x.getAttribute('aria-label'))).toEqual(['Download', 'Open', 'Send, Paid', 'Delete']);
    fireEvent.click(screen.getByRole('menuitem', { name: 'Send, Paid' }));
    expect(chosen).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(chosen).toHaveBeenCalledWith('delete');
    // The list slides away first.
    await waitFor(() => expect(screen.queryByRole('menuitem')).toBeNull());
    press('More, invoice 1042');
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Open' }));
    expect(go).toHaveBeenLastCalledWith('/1042');
  });
  it('ask in a dialog, with a filled danger button only there', () => {
    const close = vi.fn(); const remove = vi.fn();
    show(<><Button label="Remove" variant="danger" onPress={none} /><Dialog open onClose={close} title="Remove Theo?" detail="Theo loses access." error="Try again." action={{ label: 'Remove Theo', variant: 'danger', onPress: remove }} /></>);
    expect(screen.getByText('Try again.')).toBeTruthy();
    press('Remove Theo'); press('Cancel');
    expect([remove.mock.calls.length, close.mock.calls.length]).toEqual([1, 1]);
    const fill = (name: string) => getComputedStyle(screen.getByRole('button', { name })).backgroundColor;
    expect(fill('Remove Theo')).toBe('rgb(153, 27, 27)');
    expect(getComputedStyle(screen.getByText('Remove', { exact: true })).color).toBe('rgb(153, 27, 27)');
  });
  it('do not close while they work', () => {
    const close = vi.fn();
    show(<Dialog open loading onClose={close} title="Remove?" action={{ label: 'Go', onPress: none }} />);
    press('Cancel');
    expect(close).not.toHaveBeenCalled();
  });
  it('hold a task in a sheet', () => {
    const close = vi.fn(); const save = vi.fn();
    show(<Sheet open onClose={close} title="Edit address" action={{ label: 'Save', onPress: save }}><FormField label="Street"><Input value="" onChange={none} /></FormField><List label="Past"><ListRow title="Mill Lane" /></List></Sheet>);
    expect(screen.getByRole('textbox', { name: 'Street' })).toBeTruthy();
    press('Save'); press('Close');
    expect([save.mock.calls.length, close.mock.calls.length]).toEqual([1, 1]);
  });
});

describe('parts of a page', () => {
  it('open and close', () => {
    show(<Card title="Cost" inset="none"><Accordion startOpen={[1]} items={[{ title: 'Materials', value: '£312', content: <Text>Oak</Text> }, { title: 'Labour', content: <Text>Two days</Text> }]} /></Card>);
    expect([screen.queryByText('Oak'), !!screen.queryByText('Two days')]).toEqual([null, true]);
    press('Materials, £312');
    expect(screen.getByText('Oak')).toBeTruthy();
    press('Materials, £312');
    expect(screen.queryByText('Oak')).toBeNull();
  });
  it('switch tabs', () => {
    const change = vi.fn();
    show(<Tabs label="Order" value="a" onChange={change} items={[{ value: 'a', label: 'Items', count: 3, content: <Text>Shelf</Text> }, { value: 'b', label: 'Notes', content: <Text>None</Text> }]} />);
    expect(screen.getByText('Shelf')).toBeTruthy();
    expect(screen.queryByText('None')).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: 'Items, 3' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Notes' }));
    expect(change.mock.calls).toEqual([['b']]);
  });
  it('draw only the control inside a tooltip', () => {
    show(<Tooltip label="Copy link" shortcut="⌘C"><IconButton icon="copy" label="Copy link" onPress={none} /></Tooltip>);
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeTruthy();
    expect(screen.queryByText('⌘C')).toBeNull();
  });
  it('say what is empty, wrong, going or loading', () => {
    vi.useFakeTimers();
    const close = vi.fn();
    show(<><EmptyState title="No invoices yet" action={{ label: 'New invoice', href: '/new' }} /><Alert tone="negative" title="Not saved" onClose={close} /><Progress label="Uploading" value={3} max={12} amount="3 of 12" /><Progress label="Reading" /><Skeleton label="Loading people" picture /></>);
    fireEvent.click(screen.getByRole('link', { name: 'New invoice' }));
    expect(go).toHaveBeenLastCalledWith('/new');
    expect(screen.getByRole('alert')).toBeTruthy();
    press('Close');
    expect(close).toHaveBeenCalled();
    expect(screen.getByLabelText('Uploading')).toBeTruthy();
    expect(screen.queryByText('Loading people')).toBeNull();
    act(() => { vi.advanceTimersByTime(5100); });
    expect(screen.getByText('Loading people')).toBeTruthy();
  });
  it('close a toast early, say what failed in a sheet, and tell when a field is left', () => {
    vi.useFakeTimers();
    vi.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(false);
    const undo = vi.fn(); const left = vi.fn(); let dismiss = none;
    const Try = () => { const toast = useToast(); return <Button label="Archive" onPress={() => { dismiss = toast({ message: 'Archived', action: { label: 'Undo', onPress: undo } }); }} />; };
    show(<><Try /><Input label="Postcode" type="postcode" value="" onChange={none} onBlur={left} /></>);
    press('Archive'); expect(screen.getByRole('button', { name: 'Undo' })).toBeTruthy();
    act(() => dismiss());
    // Fades here take no time.
    expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull();
    expect(undo).not.toHaveBeenCalled();
    expect(screen.queryByText('Archived')).toBeNull();
    const field = screen.getByLabelText('Postcode');
    fireEvent.focus(field); fireEvent.blur(field);
    expect(left).toHaveBeenCalledTimes(1);
    show(<Sheet open onClose={none} title="Edit" error="Not saved. Try again." action={{ label: 'Save', onPress: none }}>{null}</Sheet>);
    expect(screen.getByRole('alert').textContent).toBe('Not saved. Try again.');
  });
  it('show one toast at a time, with a way back', async () => {
    vi.useFakeTimers();
    const reader = vi.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(false);
    const undo = vi.fn();
    const Try = () => { const toast = useToast(); return <><Button label="Copy" onPress={() => toast({ message: 'Link copied' })} /><Button label="Archive" onPress={() => toast({ message: 'Archived', action: { label: 'Undo', onPress: undo } })} /></>; };
    show(<Try />);
    press('Copy'); press('Archive');
    expect(screen.queryByText('Link copied')).toBeNull();
    await act(async () => { await vi.advanceTimersByTimeAsync(9000); });
    press('Undo');
    expect(undo).toHaveBeenCalledTimes(1);
    await act(async () => { await vi.advanceTimersByTimeAsync(400); });
    expect(screen.queryByText('Archived')).toBeNull();
    press('Copy');
    await act(async () => { await vi.advanceTimersByTimeAsync(5400); });
    expect(screen.queryByText('Link copied')).toBeNull();
    // Reaching it with a screen reader takes longer, so it stays longer.
    reader.mockResolvedValue(true);
    press('Copy');
    await act(async () => { await vi.advanceTimersByTimeAsync(14000); });
    expect(screen.getByText('Link copied')).toBeTruthy();
    await act(async () => { await vi.advanceTimersByTimeAsync(1400); });
    expect(screen.queryByText('Link copied')).toBeNull();
    reader.mockRestore();
  });
});
