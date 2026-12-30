import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Avatar, Badge, Button, Card, Checkbox, ChipGroup, DatePicker, DesignSystem, FormField, Icon, IconButton, Input, Link, List, ListRow, RadioGroup, SegmentedControl, Select, Stack, Switch, Text, Tray } from '../components/index';
import { Glide } from '../components/shared/glide.web';

const problems = vi.spyOn(console, 'error');
afterEach(() => { cleanup(); const calls = problems.mock.calls.map((c) => String(c[0])); problems.mockClear(); expect(calls).toEqual([]); });

function Typing({ start = '', children }: { start?: string; children: (v: string, set: (v: string) => void) => ReactNode }) {
  const [v, set] = useState(start);
  return children(v, set);
}

describe('Button', () => {
  it('presses with mouse, Enter and Space', async () => {
    const press = vi.fn();
    render(<Button label="Save" onPress={press} />);
    const b = screen.getByRole('button', { name: 'Save' });
    await userEvent.click(b); b.focus(); await userEvent.keyboard('{Enter} ');
    expect(press).toHaveBeenCalledTimes(3);
  });
  it('keeps its name and focus while loading, and ignores presses', async () => {
    const press = vi.fn();
    const { rerender } = render(<Button label="Save" onPress={press} />);
    screen.getByRole('button').focus();
    rerender(<Button label="Save" onPress={press} loading />);
    const b = screen.getByRole('button', { name: 'Save' });
    expect(document.activeElement).toBe(b);
    expect(b.getAttribute('aria-busy')).toBe('true');
    await userEvent.click(b);
    expect(press).not.toHaveBeenCalled();
  });
  it('submits its form, but not while loading', async () => {
    const sent = vi.fn((e: { preventDefault(): void }) => e.preventDefault());
    const { rerender } = render(<form onSubmit={sent}><Button label="Send" submit /></form>);
    await userEvent.click(screen.getByRole('button'));
    rerender(<form onSubmit={sent}><Button label="Send" submit loading /></form>);
    await userEvent.click(screen.getByRole('button'));
    expect(sent).toHaveBeenCalledTimes(1);
  });
  it('is a link with href, and cannot be followed when off', () => {
    render(<><Button label="Plans" href="/plans" /><Button label="Old plans" href="/old" disabled /></>);
    expect(screen.getByRole('link', { name: 'Plans' }).getAttribute('href')).toBe('/plans');
    const off = screen.getByRole('link', { name: 'Old plans' });
    expect([off.getAttribute('href'), off.getAttribute('aria-disabled')]).toEqual([null, 'true']);
  });
});

describe('Links and the router', () => {
  it('sends inside links to the router and leaves the rest to the browser', async () => {
    const go = vi.fn();
    const stay = (e: Event) => e.preventDefault(); // jsdom cannot change page
    window.addEventListener('click', stay);
    render(<DesignSystem navigate={go}><Link href="/a">Inside</Link><Link href="https://example.com" external>Outside</Link></DesignSystem>);
    await userEvent.click(screen.getByRole('link', { name: 'Inside' }));
    await userEvent.click(screen.getByRole('link', { name: /Outside/ }));
    const user = userEvent.setup();
    await user.keyboard('{Meta>}'); await user.click(screen.getByRole('link', { name: 'Inside' })); await user.keyboard('{/Meta}');
    window.removeEventListener('click', stay);
    expect(go.mock.calls).toEqual([['/a']]);
    const out = screen.getByRole('link', { name: 'Outside (opens in a new tab)' });
    expect([out.getAttribute('target'), out.getAttribute('rel')]).toEqual(['_blank', 'noopener']);
  });
});

describe('FormField and Input', () => {
  it('fills in each part of an address, and says when someone leaves', async () => {
    const left = vi.fn();
    const { container } = render(<><FormField label="Street"><Input type="address" value="" onChange={() => {}} /></FormField><FormField label="Address"><Input type="address" lines={3} value="" onChange={() => {}} /></FormField><FormField label="Town"><Input type="town" value="" onChange={() => {}} /></FormField><FormField label="Postcode"><Input type="postcode" value="" onChange={() => {}} /></FormField><FormField label="Password"><Input type="password" value="x" onChange={() => {}} onBlur={left} /></FormField></>);
    expect([...container.querySelectorAll('input, textarea')].map((x) => x.getAttribute('autocomplete'))).toEqual(['address-line1', 'street-address', 'address-level2', 'postal-code', 'current-password']);
    await userEvent.click(screen.getByLabelText('Password'));
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(left).not.toHaveBeenCalled();
    await userEvent.click(screen.getByLabelText('Town'));
    expect(left).toHaveBeenCalledTimes(1);
  });
  it('connects label, hint and error', () => {
    render(<FormField label="Email" hint="For receipts" error="Enter an email"><Input type="email" value="" onChange={() => {}} /></FormField>);
    const input = screen.getByLabelText('Email');
    const said = input.getAttribute('aria-describedby')!.split(' ').map((id) => document.getElementById(id)!.textContent);
    expect(said).toEqual(['For receipts', 'Enter an email']);
    expect([input.getAttribute('aria-invalid'), input.getAttribute('aria-required'), input.getAttribute('type')]).toEqual(['true', 'true', 'email']);
  });
  it('gives text to onChange, and submits on Enter', async () => {
    const sent = vi.fn();
    render(<Typing>{(v, set) => <FormField label="Name"><Input value={v} onChange={set} onSubmit={() => sent(v)} /></FormField>}</Typing>);
    await userEvent.type(screen.getByLabelText('Name'), 'Ada{Enter}');
    expect(sent).toHaveBeenCalledWith('Ada');
  });
  it('reads a unit with its field', () => {
    render(<FormField label="Amount"><Input type="money" prefix="£" suffix="GBP" value="5" onChange={() => {}} /></FormField>);
    const ids = screen.getByLabelText('Amount').getAttribute('aria-describedby')!.split(' ');
    expect(ids.map((id) => document.getElementById(id)!.textContent)).toEqual(['£', 'GBP']);
  });
  it('clears a search and keeps focus', async () => {
    render(<Typing start="mill">{(v, set) => <Input type="search" label="Search orders" value={v} onChange={set} />}</Typing>);
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    const input = screen.getByRole<HTMLInputElement>('searchbox', { name: 'Search orders' });
    expect([input.value, document.activeElement === input, screen.queryByRole('button')]).toEqual(['', true, null]);
  });
  it('shows and hides a password', async () => {
    render(<FormField label="Password"><Input type="password" value="x" onChange={() => {}} /></FormField>);
    const input = screen.getByLabelText('Password');
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input.getAttribute('type')).toBe('text');
    await userEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(input.getAttribute('type')).toBe('password');
  });
  it('complains when it has no name', () => {
    render(<Input value="" onChange={() => {}} />);
    expect(problems.mock.calls[0]![0]).toMatch(/needs a FormField/);
    problems.mockClear();
  });
});

it('tells buttons with the same label apart, without showing it', () => {
  render(<List label="Today"><ListRow title="Amlodipine" detail="Overdue since 08:00" detailTone="caution" trailing={<Button label="Mark as given" about="Amlodipine" onPress={() => {}} />} /><ListRow title="Metformin" detail="Due at 18:00" trailing={<Button label="Mark as given" about="Metformin" onPress={() => {}} />} /></List>);
  expect(screen.getByRole('button', { name: 'Mark as given, Amlodipine' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Mark as given, Metformin' })).toBeTruthy();
  expect(screen.queryByText(/, Amlodipine/)).toBeNull();
  expect(screen.getByText('Overdue since 08:00').dataset.tone).toBe('caution');
  expect(screen.getByText('Due at 18:00').dataset.tone).toBe('muted');
});

describe('ListRow and Card', () => {
  it('reads each row as one stop, inside a named list', () => {
    render(<List label="Account"><ListRow title="Plan" value="Team" href="/plan" /><ListRow title="Name" value="Ada" /></List>);
    expect(screen.getByRole('list', { name: 'Account' }).children.length).toBe(2);
    expect(screen.getByRole('link').textContent).toBe('PlanTeam');
    expect(screen.queryByRole('button')).toBeNull();
  });
  it('is not in a list item when it stands alone', () => {
    const { container } = render(<ListRow title="Plan" />);
    expect(container.querySelector('li')).toBeNull();
  });
  it('names a pressable card by its title', async () => {
    const press = vi.fn();
    render(<Card title="Import" onPress={press}><Text>CSV or Excel</Text></Card>);
    await userEvent.click(screen.getByRole('button', { name: 'Import' }));
    expect(press).toHaveBeenCalledOnce();
    expect(screen.getByRole('heading', { level: 2, name: 'Import' })).toBeTruthy();
  });
});

describe('Text', () => {
  it('is a heading only when told, and a span inside other text', () => {
    const { container } = render(<><Text kind="title" level={1}>Account</Text><Text kind="heading">Not one</Text><Text>Pay <Text kind="strong">today</Text></Text></>);
    expect(screen.getAllByRole('heading').length).toBe(1);
    expect(container.querySelector('p span')?.textContent).toBe('today');
  });
});

function Held<T>({ start, children }: { start: T; children: (v: T, set: (v: T) => void) => ReactNode }) {
  const [v, set] = useState(start);
  return children(v, set);
}
const pays = [{ value: 'standard', label: 'Standard', detail: 'Arrives Thursday', aside: 'Free' }, { value: 'next', label: 'Next day', aside: '£4.50' }, { value: 'collect', label: 'Collect', disabled: true }];
const shops = ['Ashbourne', 'Bakewell', 'Belper', 'Buxton', 'Derby'].map((label) => ({ value: label.toLowerCase(), label, disabled: label === 'Belper' }));
const many = [...'ABCDEFGHIJKLMN'].map((c) => ({ value: c, label: c === 'C' ? 'Côte' : `Place ${c}` }));

describe('Switch, Checkbox and RadioGroup', () => {
  it('switches with a press, Space and Enter, and waits while saving', async () => {
    const change = vi.fn();
    const { rerender } = render(<Switch label="Receipts" value={false} onChange={change} />);
    const user = userEvent.setup();
    const it_ = screen.getByRole<HTMLInputElement>('switch', { name: 'Receipts' });
    await user.click(it_); await user.keyboard(' '); await user.keyboard('{Enter}');
    expect(change.mock.calls).toEqual([[true], [true], [true]]);
    rerender(<Switch label="Receipts" value onChange={change} saving />);
    await user.click(it_); await user.keyboard('{Enter}');
    expect([change.mock.calls.length, it_.checked, it_.getAttribute('aria-busy')]).toEqual([3, true, 'true']);
  });
  it('checks a box by its label, and says its detail and error apart from its name', async () => {
    const change = vi.fn();
    render(<Checkbox label="I agree" detail="We email once" error="Confirm this" value={false} onChange={change} />);
    const box = screen.getByRole('checkbox', { name: 'I agree', description: 'We email once Confirm this' });
    expect(box.getAttribute('aria-invalid')).toBe('true');
    await userEvent.click(screen.getByText('We email once'));
    expect(change).toHaveBeenCalledWith(true);
  });
  it('turns everything on from mixed, whatever its value, and stays mixed until told', async () => {
    const change = vi.fn();
    render(<Checkbox label="All" value mixed onChange={change} />);
    const box = screen.getByRole<HTMLInputElement>('checkbox');
    expect(box.indeterminate).toBe(true);
    await userEvent.click(box);
    expect(change).toHaveBeenCalledWith(true);
  });
  it('chooses with arrows, skips what is off, and reads the price with the name', async () => {
    render(<Held<string | null> start={null}>{(v, set) => <RadioGroup label="Delivery" hint="To Derby" error="Choose one" value={v} onChange={set} options={pays} />}</Held>);
    const group = screen.getByRole('radiogroup', { name: 'Delivery', description: 'To Derby Choose one' });
    expect(group.getAttribute('aria-invalid')).toBe('true');
    const user = userEvent.setup();
    await user.click(screen.getByText('£4.50'));
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Next day £4.50' }).checked).toBe(true);
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Standard Free', description: 'Arrives Thursday' }).checked).toBe(true);
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Collect' }).disabled).toBe(true);
  });
});

describe('SegmentedControl and ChipGroup', () => {
  it('is one stop, and arrows move the choice', async () => {
    render(<Held start="week">{(v, set) => <SegmentedControl label="Range" value={v} onChange={set} options={[{ value: 'week', label: 'Week' }, { value: 'year', label: 'Year' }]} />}</Held>);
    const user = userEvent.setup();
    await user.tab(); await user.keyboard('{ArrowRight}');
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Year' }).checked).toBe(true);
    await user.tab();
    expect(document.activeElement).toBe(document.body);
  });
  it('turns filters on and off, and keeps the order of the options', async () => {
    const change = vi.fn();
    render(<Held<string[]> start={['paid']}>{(v, set) => <ChipGroup label="Status" value={v} onChange={(x) => { change(x); set(x); }} options={[{ value: 'late', label: 'Late', count: 1 }, { value: 'draft', label: 'Draft' }, { value: 'paid', label: 'Paid', count: 38 }]} />}</Held>);
    await userEvent.click(screen.getByRole('button', { name: 'Late 1', pressed: false }));
    await userEvent.click(screen.getByRole('button', { name: 'Paid 38', pressed: true }));
    expect(change.mock.calls).toEqual([[['late', 'paid']], [['late']]]);
  });
});

describe('Select', () => {
  const one = (start: string | null, change = vi.fn(), options = shops) => { render(<Held<string | null> start={start}>{(v, set) => <FormField label="Shop" hint="Near you"><Select value={v} onChange={(x) => { change(x); set(x); }} options={options} /></FormField>}</Held>); return change; };
  const active = (e: Element) => document.getElementById(e.getAttribute('aria-activedescendant') ?? '')?.textContent?.trim();
  it('is named by its field and shows what is chosen', () => {
    one('derby');
    const box = screen.getByRole('combobox', { name: 'Shop', description: 'Near you' });
    expect([box.textContent, box.getAttribute('aria-expanded')]).toEqual(['Derby', 'false']);
  });
  it('opens, moves past what is off, chooses, and keeps focus', async () => {
    const change = one('bakewell');
    const user = userEvent.setup();
    await user.tab(); await user.keyboard('{ArrowDown}');
    const box = screen.getByRole('combobox');
    expect([active(box), screen.getByRole('option', { selected: true }).textContent!.trim()]).toEqual(['Bakewell', 'Bakewell']);
    await user.keyboard('{ArrowDown}');
    expect(active(box)).toBe('Buxton');
    await user.keyboard('{Enter}');
    expect(change.mock.calls).toEqual([['buxton']]);
    expect([screen.queryByRole('listbox'), document.activeElement === box, box.textContent]).toEqual([null, true, 'Buxton']);
  });
  it('changes nothing on Escape or Tab, and does not close what it is in', async () => {
    const outer = vi.fn();
    const change = vi.fn();
    render(<div onKeyDown={(e) => { if (e.key === 'Escape') outer(); }}><Select label="Shop" value={null} onChange={change} options={shops} /></div>);
    const user = userEvent.setup();
    await user.tab(); await user.keyboard('{Enter}{End}{Escape}');
    expect([screen.queryByRole('listbox'), outer.mock.calls.length]).toEqual([null, 0]);
    await user.keyboard('{Enter}'); await user.tab();
    expect([screen.queryByRole('listbox'), change.mock.calls.length]).toEqual([null, 0]);
  });
  it('jumps to a name as it is typed, and through names with the same letter', async () => {
    one(null);
    const user = userEvent.setup();
    await user.tab(); await user.keyboard('bu');
    expect(active(screen.getByRole('combobox'))).toBe('Buxton');
    await user.keyboard('{Escape}');
    await new Promise((r) => setTimeout(r, 750));
    await user.keyboard('b');
    expect(active(screen.getByRole('combobox'))).toBe('Bakewell');
    await user.keyboard('b');
    expect(active(screen.getByRole('combobox'))).toBe('Buxton');
  });
  it('ignores an option that is off, and closes when people press elsewhere', async () => {
    const change = one(null);
    const user = userEvent.setup();
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('option', { name: 'Belper' }));
    expect([change.mock.calls.length, !!screen.queryByRole('listbox')]).toEqual([0, true]);
    await user.click(document.body);
    expect(screen.queryByRole('listbox')).toBeNull();
  });
  it('searches a long list without minding accents', async () => {
    const change = one(null, vi.fn(), many as typeof shops);
    const user = userEvent.setup();
    await user.click(screen.getByRole('combobox', { name: 'Shop' }));
    const search = screen.getByRole('combobox', { name: 'Search' });
    expect(document.activeElement).toBe(search);
    await user.keyboard('cote');
    expect(screen.getAllByRole('option').length).toBe(1);
    await user.keyboard('x');
    expect(screen.getByText('Nothing matches “cotex”')).toBeTruthy();
    await user.keyboard('{Backspace}{Enter}');
    expect(change).toHaveBeenCalledWith('C');
    expect(document.activeElement).toBe(screen.getByRole('combobox', { name: 'Shop' }));
  });
  it('complains when it has no name', () => {
    render(<><Select value={null} onChange={() => {}} options={shops} /><DatePicker value={null} onChange={() => {}} /></>);
    expect(problems.mock.calls.map((c) => String(c[0]).split(' ')[0])).toEqual(['Select', 'DatePicker']);
    problems.mockClear();
  });
});

describe('DatePicker', () => {
  const sunday = (d: string) => new Date(`${d}T00:00:00Z`).getUTCDay() === 0;
  const one = (start: string | null, change = vi.fn()) => { render(<Held<string | null> start={start}>{(v, set) => <><FormField label="Delivery"><DatePicker value={v} onChange={(x) => { change(x); set(x); }} min="2026-03-03" max="2026-05-20" unavailable={sunday} /></FormField><button type="button" onClick={() => set('2026-04-01')}>April</button></>}</Held>); return change; };
  it('takes a typed date and tidies it afterwards', async () => {
    const change = one(null);
    const user = userEvent.setup();
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Delivery' });
    await user.type(input, '4/3/2026');
    expect([change.mock.lastCall![0], input.value]).toEqual(['2026-03-04', '4/3/2026']);
    await user.tab();
    expect(input.value).toBe('4 March 2026');
    await user.clear(input);
    expect(change.mock.lastCall![0]).toBeNull();
  });
  it('refuses a day that is not allowed, keeps the text, and marks it only afterwards', async () => {
    const change = one(null);
    const user = userEvent.setup();
    const input = screen.getByRole<HTMLInputElement>('textbox');
    await user.type(input, '8 March 2026');
    expect(change.mock.calls.filter(([x]) => x)).toEqual([]);
    expect(input.getAttribute('aria-invalid')).toBeNull();
    await user.tab();
    expect([input.value, input.getAttribute('aria-invalid')]).toEqual(['8 March 2026', 'true']);
  });
  it('follows a value set from outside', async () => {
    one('2026-03-05');
    await userEvent.click(screen.getByText('April'));
    expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe('1 April 2026');
  });
  it('is used by keyboard alone, and gives focus back', async () => {
    const change = one('2026-03-05');
    const user = userEvent.setup();
    await user.tab(); await user.keyboard('{ArrowDown}');
    const at = () => document.activeElement!.getAttribute('aria-label');
    expect(at()).toBe('Thursday 5 March 2026');
    await user.keyboard('{ArrowRight}{ArrowDown}'); expect(at()).toBe('Friday 13 March 2026');
    await user.keyboard('{End}'); expect(at()).toBe('Sunday 15 March 2026, unavailable');
    await user.keyboard('{Enter}'); expect(change).not.toHaveBeenCalled();
    await user.keyboard('{Home}{PageDown}'); expect(at()).toBe('Thursday 9 April 2026');
    await user.keyboard('{PageDown}{PageDown}'); expect(at()).toBe('Wednesday 20 May 2026');
    await user.keyboard('{Enter}');
    expect([change.mock.calls, screen.queryByRole('dialog'), document.activeElement === screen.getByRole('textbox')]).toEqual([[['2026-05-20']], null, true]);
  });
  it('stops at the first and last month, and closes on Escape', async () => {
    one('2026-03-05');
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Open calendar' }));
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Previous month' }).disabled).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByRole('grid', { name: 'April 2026' })).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('grid')).toBeNull();
  });
  it('can be typed only', () => {
    render(<DatePicker label="Born" value={null} onChange={() => {}} calendar={false} />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('Avatar and Badge', () => {
  it('makes initials, and is silent beside a name', () => {
    const { container } = render(<><Avatar name="Ada de Marlow" /><Avatar name="Pier Studio Ltd" kind="organisation" /><Avatar name="Ada Marlow" size="sm" /><Avatar name="Åsa" announce /><Avatar name="" /></>);
    expect([...container.children].map((c) => c.textContent)).toEqual(['AM', 'PS', 'A', 'Å', '']);
    expect(screen.getAllByRole('img').map((x) => x.getAttribute('aria-label'))).toEqual(['Åsa']);
  });
  it('shows initials until the picture arrives, and if it never does', () => {
    const { container, rerender } = render(<Avatar name="Ada Marlow" src="/a.jpg" />);
    expect(container.textContent).toBe('AM');
    fireEvent.load(container.querySelector('img')!);
    expect(container.textContent).toBe('');
    rerender(<Avatar name="Ada Marlow" src="/b.jpg" />);
    expect(container.textContent).toBe('AM');
    fireEvent.error(container.querySelector('img')!);
    expect([container.textContent, container.querySelector('img')]).toEqual(['AM', null]);
  });
  it('is plain text', () => { render(<Badge label="Paid" tone="positive" />); expect(screen.getByText('Paid').getAttribute('role')).toBeNull(); });
});

const everything = (
  <main>
    <Stack gap="section" inset="screen">
      <Text kind="title" level={1}>Account</Text>
      <Text>Read our <Link href="/privacy">privacy policy</Link>.</Text>
      <Card title="Billing" action={<Link href="/bills" standalone>See all bills</Link>} inset="none"><List label="Billing"><ListRow title="Plan" value="Team" href="/plan" /><ListRow title="Invoice" detail="Due 4 March" value="£48.00" valueDetail="+£4" valueTone="caution" onPress={() => {}} /><ListRow title="Card" disabled detail="Ask an owner" onPress={() => {}} /></List></Card>
      <Card title="Delivery" inset="none"><RadioGroup label="Delivery" hideLabel look="rows" value="next" onChange={() => {}} options={pays} /></Card>
      <RadioGroup label="Pay" hint="Once" error="Choose one" value={null} onChange={() => {}} options={pays} />
      <Checkbox label="I agree" detail="We email once" error="Confirm this" value={false} onChange={() => {}} />
      <FormField label="Shop" hint="Near you" error="Choose a shop"><Select value={null} onChange={() => {}} options={shops} /></FormField>
      <FormField label="Day"><DatePicker value="2026-03-05" onChange={() => {}} /></FormField>
      <SegmentedControl label="Range" value="a" onChange={() => {}} options={[{ value: 'a', label: 'Week' }, { value: 'b', label: 'Year' }]} />
      <ChipGroup label="Status" value={['b']} onChange={() => {}} options={[{ value: 'a', label: 'Late', count: 1 }, { value: 'b', label: 'Paid' }]} />
      <List label="People"><ListRow leading={<Avatar name="Ada Marlow" />} title="Ada Marlow" trailing={<Switch label="Ada Marlow" value onChange={() => {}} />} /></List>
      <Badge label="Paid" tone="positive" />
      <Tray title="One view" detail="Everything together."><Card title="Usage"><Text kind="figure" numeric>268</Text></Card></Tray>
      <Card title="Import" href="/import"><Text tone="muted">CSV or Excel</Text></Card>
      <FormField label="Email" hint="For receipts" error="Enter an email"><Input type="email" value="" onChange={() => {}} /></FormField>
      <FormField label="Notes" optional><Input lines={3} value="" onChange={() => {}} /></FormField>
      <FormField label="Password"><Input type="password" value="a" onChange={() => {}} /></FormField>
      <Input type="search" label="Search" value="a" onChange={() => {}} />
      <Stack gap="related" direction="row" wrap><Button label="Save" onPress={() => {}} icon="check" /><Button label="Saving" onPress={() => {}} loading /><Button label="Off" onPress={() => {}} disabled /><IconButton icon="star" label="Favourite" selected onPress={() => {}} /><IconButton icon="settings" label="Settings" href="/settings" /><Icon name="warning" label="Warning" tone="caution" /></Stack>
    </Stack>
  </main>
);

it('has no accessibility faults that axe can find', async () => {
  const { container } = render(everything);
  const { violations, passes } = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } }); // jsdom has no colours: npm run check covers contrast
  expect(violations.map((v) => `${v.id}: ${v.nodes[0]!.html}`)).toEqual([]);
  expect(passes.length).toBeGreaterThan(15);
});

it('renders on a server', () => { expect(renderToString(everything)).toContain('Account'); });

describe('The mark that slides to what is chosen', () => {
  it('follows at once when what it marks changes size by itself, as when a font arrives', () => {
    const told: (() => void)[] = [];
    vi.stubGlobal('ResizeObserver', class { constructor(f: () => void) { told.push(f); } observe() {} unobserve() {} disconnect() {} });
    const { container } = render(<div><Glide on=".on" /><b className="on">Week</b></div>);
    const mark = container.querySelector<HTMLElement>('.ds-glide')!;
    Object.defineProperty(container.querySelector('.on')!, 'offsetWidth', { configurable: true, value: 91 });
    told.forEach((f) => f());
    expect(mark.style.width).toBe('91px');
    vi.unstubAllGlobals();
  });
});
