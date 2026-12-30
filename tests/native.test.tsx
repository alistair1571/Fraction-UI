import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Avatar, Badge, Button, Card, Checkbox, ChipGroup, DatePicker, DesignSystem, FormField, IconButton, Input, Link, List, ListRow, RadioGroup, SegmentedControl, Select, Stack, Switch, Text } from '../components/index.native';
import { resolve } from '../components/shared/theme.native';
import { vellum } from '../dist/vellum.native';

afterEach(cleanup);
const go = vi.fn();
const show = (ui: React.ReactNode) => render(<DesignSystem theme={vellum} mode="light" navigate={go}>{ui}</DesignSystem>);

it('works out a theme for the mode and width', () => {
  const phone = resolve(vellum, true, 390, 1, false);
  const tablet = resolve(vellum, false, 900, 1, false);
  expect([phone.text.display.fontSize, tablet.text.display.fontSize]).toEqual([36, 56]);
  // An app is always under a finger, so it gets the larger sizes at any width.
  expect([tablet.text.body.fontSize, tablet.size.controlLg]).toEqual([16, 44]);
  expect([phone.space.page, tablet.space.page]).toEqual([64, 96]);
  expect([phone.color.action, tablet.color.action]).toEqual(['#FAFAF9', '#000000']);
  expect('compact' in phone.text.display).toBe(false);
});

describe('components', () => {
  it('press, and go places', () => {
    const press = vi.fn();
    show(<><Button label="Save" onPress={press} /><Button label="Wait" onPress={press} loading /><Button label="Off" onPress={press} disabled /><IconButton icon="close" label="Close" onPress={press} /><Button label="Plans" href="/plans" /></>);
    for (const n of ['Save', 'Wait', 'Off', 'Close']) fireEvent.click(screen.getByRole('button', { name: n }));
    expect(press).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole('link', { name: 'Plans' }));
    expect(go).toHaveBeenLastCalledWith('/plans');
  });
  it('names what a button acts on, and colours a status', () => {
    show(<ListRow title="Amlodipine" detail="Overdue since 08:00" detailTone="caution" trailing={<Button label="Mark as given" about="Amlodipine" onPress={() => {}} />} />);
    expect(screen.getByRole('button', { name: 'Mark as given, Amlodipine' })).toBeTruthy();
    expect(screen.getByText('Mark as given').textContent).toBe('Mark as given');
    expect(getComputedStyle(screen.getByText('Overdue since 08:00')).color).toBe('rgb(130, 98, 53)');
  });
  it('make rows and cards one stop', () => {
    const press = vi.fn();
    show(<List label="Account"><ListRow title="Plan" value="Team" href="/plan" /><ListRow title="Name" onPress={press} /></List>);
    fireEvent.click(screen.getByRole('link'));
    expect(go).toHaveBeenLastCalledWith('/plan');
    fireEvent.click(screen.getByRole('button'));
    expect(press).toHaveBeenCalledOnce();
    cleanup();
    show(<Card title="Import" onPress={press}><Text>CSV</Text></Card>);
    fireEvent.click(screen.getByRole('button', { name: /^Import/ }));
    expect(press).toHaveBeenCalledTimes(2);
  });
  it('name fields by their label and pass on the text', () => {
    const change = vi.fn();
    show(<FormField label="Email" error="Enter an email"><Input type="email" value="" onChange={change} /></FormField>);
    fireEvent.change(screen.getByRole('textbox', { name: 'Email' }), { target: { value: 'a@b.c' } });
    expect(change).toHaveBeenCalledWith('a@b.c');
    expect(screen.getByText('Enter an email')).toBeTruthy();
  });
  it('read a unit with its field, and a pressable card in full', () => {
    show(<><FormField label="Amount"><Input type="money" prefix="£" suffix="GBP" value="5" onChange={() => {}} /></FormField><Card title="Import" onPress={() => {}}><Text>CSV</Text></Card></>);
    expect(screen.getByRole('textbox', { name: 'Amount, £, GBP' })).toBeTruthy();
    expect(screen.getByRole('button').textContent).toBe('ImportCSV');
  });
  it('clear a search', () => {
    const change = vi.fn();
    show(<Input type="search" label="Search" value="mill" onChange={change} />);
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(change).toHaveBeenCalledWith('');
  });
  it('keep a link inside its sentence', () => {
    show(<Stack gap="group"><Text>Read our <Link href="/privacy">policy</Link>.</Text></Stack>);
    fireEvent.click(screen.getByRole('link', { name: 'policy' }));
    expect(go).toHaveBeenLastCalledWith('/privacy');
  });
  it('explain a missing DesignSystem', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Text>Hi</Text>)).toThrow(/Put DesignSystem around the app/);
    quiet.mockRestore();
  });
});

describe('choices', () => {
  const pays = [{ value: 'standard', label: 'Standard', detail: 'Arrives Thursday', aside: 'Free' }, { value: 'next', label: 'Next day', disabled: true }];
  it('turn on and off, and wait while saving', () => {
    const change = vi.fn();
    show(<><Switch label="Receipts" value={false} onChange={change} /><Switch label="Charges" value onChange={change} saving /><Checkbox label="I agree" detail="Once" value={false} onChange={change} /><Checkbox label="All" value mixed onChange={change} /></>);
    for (const [role, name] of [['switch', 'Receipts'], ['switch', 'Charges'], ['checkbox', 'I agree'], ['checkbox', 'All']] as const) fireEvent.click(screen.getByRole(role, { name }));
    expect(change.mock.calls).toEqual([[true], [true], [true]]);
  });
  it('choose one, and never one that is off', () => {
    const change = vi.fn();
    show(<><RadioGroup label="Delivery" value={null} onChange={change} options={pays} error="Choose one" /><SegmentedControl label="Range" value="a" onChange={change} options={[{ value: 'a', label: 'Week' }, { value: 'b', label: 'Year' }]} /></>);
    for (const name of ['Standard, Free, Arrives Thursday', 'Next day', 'Week', 'Year']) fireEvent.click(screen.getByRole('radio', { name }));
    expect(change.mock.calls).toEqual([['standard'], ['b']]);
    expect(screen.getByText('Choose one')).toBeTruthy();
  });
  it('filter with chips, in the order of the options', () => {
    const change = vi.fn();
    show(<ChipGroup label="Status" value={['paid']} onChange={change} options={[{ value: 'late', label: 'Late', count: 1 }, { value: 'paid', label: 'Paid' }]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Late, 1' }));
    expect(change).toHaveBeenCalledWith(['late', 'paid']);
  });
  it('select from a sheet, and close it', async () => {
    const change = vi.fn();
    show(<FormField label="Delivery"><Select value={null} onChange={change} options={pays} /></FormField>);
    fireEvent.click(screen.getByRole('combobox', { name: 'Delivery' }));
    fireEvent.click(screen.getByRole('radio', { name: 'Standard, Arrives Thursday' }));
    expect(change).toHaveBeenCalledWith('standard');
    expect(screen.queryByRole('radio')).toBeNull();
  });
  it('take a typed date, or one from the calendar', async () => {
    const change = vi.fn();
    show(<FormField label="Day"><DatePicker value="2026-03-05" onChange={change} unavailable={(d) => d === '2026-03-08'} /></FormField>);
    fireEvent.change(screen.getByRole('textbox', { name: 'Day' }), { target: { value: '6 3 26' } });
    expect(change).toHaveBeenLastCalledWith('2026-03-06');
    fireEvent.click(screen.getByRole('button', { name: 'Open calendar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sunday 8 March 2026, unavailable' }));
    expect(change).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
    fireEvent.click(screen.getByRole('button', { name: 'Wednesday 1 April 2026' }));
    expect(change).toHaveBeenLastCalledWith('2026-04-01');
    // The day is seen to land, and then the panel goes.
    await waitFor(() => expect(screen.queryByText('April 2026')).toBeNull());
  });
  it('show people and states', () => {
    show(<><Avatar name="Ada Marlow" announce /><Badge label="Late" tone="negative" /></>);
    expect(screen.getByLabelText('Ada Marlow').textContent).toBe('AM');
    expect(getComputedStyle(screen.getByText('Late')).color).toBe('rgb(153, 27, 27)');
  });
});
