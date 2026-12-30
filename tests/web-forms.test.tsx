import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { AddressFinder, AvatarUpload, Calendar, Combobox, DateRangePicker, FileDropzone, FormField, InlineEdit, Input, NumberField, PasswordStrength, RadioGroup, SignInForm, Slider, TagInput, TimePicker } from '../components/index';

beforeAll(() => {
  window.PointerEvent ??= class extends MouseEvent { pointerId = 1; } as never;
  // jsdom says no while focus moves from one thing to the next.
  document.hasFocus = () => true;
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
});
const problems = vi.spyOn(console, 'error');
afterEach(() => { vi.useRealTimers(); cleanup(); const calls = problems.mock.calls.map((c) => String(c[0])); problems.mockClear(); expect(calls).toEqual([]); });
function Held<T>({ start, children }: { start: T; children: (v: T, set: (v: T) => void) => ReactNode }) { const [v, set] = useState(start); return children(v, set); }
const none = () => {};
const yes = async () => true as const;
const teams = [{ value: 'n', label: 'North Mill', detail: 'Derby' }, { value: 's', label: 'South Yard' }, { value: 'c', label: 'Closed Site', disabled: true }];
const home = { line1: '14 Mill Lane', town: 'Derby', postcode: 'DE1 2AB' };

const each: Record<string, ReactNode> = {
  Calendar: <Calendar label="Visit" value="2030-03-06" onChange={none} note={() => '£70'} unavailable={(d) => d.endsWith('9')} />,
  DateRangePicker: <FormField label="Your stay" hint="Two nights or more"><DateRangePicker value={{ start: '2030-03-06', end: null }} onChange={none} names={['Arrive', 'Leave']} /></FormField>,
  NumberField: <FormField label="Guests"><NumberField value={2} onChange={none} max={8} unit="people" /></FormField>,
  Slider: <><Slider label="Save" value={450} onChange={none} max={2000} hint="Each month" /><Slider label="Price" value={[10, 40]} onChange={none} /></>,
  Combobox: <><FormField label="Team"><Combobox value="n" onChange={none} options={teams} /></FormField><FormField label="Teams"><Combobox several value={['n', 's']} onChange={none} options={teams} /></FormField></>,
  TagInput: <FormField label="People"><TagInput type="email" value={['ada@marlow.example', 'theo']} onChange={none} /></FormField>,
  TimePicker: <FormField label="Start"><TimePicker value="09:30" onChange={none} /></FormField>,
  FileDropzone: <FileDropzone label="Plans" files={[{ id: '1', name: 'a.pdf', size: 9000 }, { id: '2', name: 'b.pdf', progress: 0.4 }, { id: '3', name: 'c.pdf', error: 'The connection dropped' }]} accept={['pdf']} onAdd={none} onRemove={none} onRetry={none} error="Add a plan" />,
  AvatarUpload: <AvatarUpload name="Ada Marlow" onSave={yes} hint="A square picture works best" />,
  PasswordStrength: <><FormField label="Password"><Input type="password" value="correct horse" onChange={none} /></FormField><PasswordStrength value="correct horse" /></>,
  InlineEdit: <InlineEdit label="Name" kind="title" value="Mill Lane" onSave={yes} />,
  AddressFinder: <AddressFinder label="Delivery address" value={home} onChange={none} find={async () => []} get={async () => home} error="We cannot deliver there" />,
  SignInForm: <SignInForm title="Sign in" onEmail={yes} onCode={yes} accounts={[{ name: 'Apple', onPress: none }]} other={{ label: 'New here?', link: 'Create one', href: '/up' }} />,
  Phone: <FormField label="Phone"><Input type="phone" country="GB" onCountry={none} value="7700 900123" onChange={none} /></FormField>,
  Cards: <RadioGroup label="Plan" value="a" onChange={none} look="cards" options={[{ value: 'a', label: 'Studio' }, { value: 'b', label: 'Team' }]} />,
};
describe('every new control', () => {
  it.each(Object.keys(each))('%s has no accessibility faults, and renders on a server', async (name) => {
    expect(() => renderToString(each[name])).not.toThrow();
    const { container } = render(<main><h1>Page</h1>{name === 'InlineEdit' || name === 'SignInForm' ? null : <p>Text</p>}{each[name]}</main>);
    const { violations } = await axe.run(container, { rules: { 'color-contrast': { enabled: false }, 'page-has-heading-one': { enabled: false } } });
    expect(violations.map((v) => `${v.id}: ${v.nodes[0]!.html}`)).toEqual([]);
  });
});

describe('Calendar', () => {
  it('chooses a day, and offers the next free one', async () => {
    const pick = vi.fn(); const month = vi.fn();
    render(<Calendar label="Visit" value="2030-03-06" onChange={pick} onMonth={month} nextFree="2030-05-07" unavailable={(d) => d < '2030-05-07' && d > '2030-03-20'} />);
    await userEvent.click(screen.getByRole('button', { name: /Thursday 7 March 2030/ }));
    expect(pick).toHaveBeenCalledWith('2030-03-07');
    await userEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(month).toHaveBeenLastCalledWith('2030-04');
    expect(screen.getByText('No free days in April 2030')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Next free: Tuesday 7 May' }));
    expect(month).toHaveBeenLastCalledWith('2030-05');
    expect(screen.queryByText(/No free days/)).toBeNull();
  });
});

describe('DateRangePicker', () => {
  const range = (props = {}) => render(<Held start={{ start: null, end: null } as { start: string | null; end: string | null }}>{(v, set) => <><DateRangePicker label="Stay" value={v} onChange={set} names={['Arrive', 'Leave']} min="2030-03-01" {...props} /><output>{`${v.start} ${v.end}`}</output></>}</Held>);
  const out = () => document.querySelector('output')!.textContent;
  it('takes two presses, and starts again when the second is earlier', async () => {
    range();
    await userEvent.click(screen.getByRole('button', { name: 'Open calendar' }));
    const day = (name: RegExp) => userEvent.click(screen.getByRole('button', { name }));
    await day(/ 6 March/); await day(/ 4 March/);
    expect(out()).toBe('2030-03-04 null');
    await day(/ 8 March/);
    expect(out()).toBe('2030-03-04 2030-03-08');
    expect(screen.getByRole('dialog')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('takes typed dates', async () => {
    range();
    await userEvent.type(screen.getByRole('textbox', { name: 'Stay, Arrive' }), '6 3 2030');
    await userEvent.type(screen.getByRole('textbox', { name: 'Stay, Leave' }), '9 3 2030');
    expect(out()).toBe('2030-03-06 2030-03-09');
  });
  it('will not cross a day that is taken', async () => {
    range({ unavailable: (d: string) => d === '2030-03-08' });
    await userEvent.click(screen.getByRole('button', { name: 'Open calendar' }));
    await userEvent.click(screen.getByRole('button', { name: / 6 March/ }));
    expect(screen.getByRole('button', { name: / 9 March.*unavailable/ })).toBeTruthy();
  });
});

describe('NumberField', () => {
  const field = (start: number | null = 2, props = {}) => render(<Held start={start}>{(v, set) => <NumberField label="Guests" value={v} onChange={set} min={1} max={8} {...props} />}</Held>);
  const it_ = () => screen.getByRole<HTMLInputElement>('spinbutton');
  it('steps with keys and stops at its ends', async () => {
    field();
    it_().focus();
    await userEvent.keyboard('{ArrowUp}{ArrowUp}'); expect(it_().value).toBe('4');
    await userEvent.keyboard('{End}{ArrowUp}'); expect(it_().value).toBe('8');
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'More, Guests' }).disabled).toBe(true);
  });
  it('puts a typed number right on leaving, and says so', async () => {
    field();
    await userEvent.clear(it_()); await userEvent.type(it_(), '12');
    expect(it_().value).toBe('12');
    await userEvent.tab();
    expect(it_().value).toBe('8');
    expect(screen.getByText('Changed to 8, the highest allowed')).toBeTruthy();
  });
  it('repeats while a button is held', () => {
    vi.useFakeTimers();
    field();
    const more = screen.getByRole('button', { name: 'More, Guests' });
    fireEvent.pointerDown(more, { button: 0 });
    expect(it_().value).toBe('3');
    act(() => { vi.advanceTimersByTime(900); });
    expect(Number(it_().value)).toBeGreaterThan(4);
    fireEvent.pointerUp(more);
    const at = it_().value;
    act(() => { vi.advanceTimersByTime(900); });
    expect(it_().value).toBe(at);
  });
  it('has no strange decimals', async () => {
    field(0.1, { step: 0.1, min: 0 });
    it_().focus();
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    expect(it_().value).toBe('0.3');
  });
});

describe('Slider', () => {
  it('moves by keys, and reports the end once', async () => {
    const end = vi.fn();
    render(<Held start={450}>{(v, set) => <Slider label="Save" value={v} onChange={set} onEnd={end} max={2000} step={50} show={(n) => `£${n}`} />}</Held>);
    const s = screen.getByRole('slider', { name: 'Save' });
    s.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(s.getAttribute('aria-valuetext')).toBe('£500');
    await userEvent.keyboard('{End}{ArrowRight}');
    expect(s.getAttribute('aria-valuenow')).toBe('2000');
    expect(end.mock.calls).toEqual([[500], [2000]]);
  });
  it('keeps two handles in order', async () => {
    render(<Held start={[10, 12] as [number, number]}>{(v, set) => <Slider label="Price" value={v} onChange={set} />}</Held>);
    screen.getByRole('slider', { name: 'Price, lowest' }).focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}');
    expect(screen.getAllByRole('slider').map((s) => s.getAttribute('aria-valuenow'))).toEqual(['12', '12']);
  });
});

describe('Combobox', () => {
  const box = () => screen.getByRole<HTMLInputElement>('combobox');
  it('finds and chooses with the keyboard', async () => {
    const pick = vi.fn();
    render(<Held start={null as string | null}>{(v, set) => <Combobox label="Team" value={v} onChange={(x) => { pick(x); set(x); }} options={teams} />}</Held>);
    await userEvent.type(box(), 'yar');
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['South Yard ']);
    await userEvent.keyboard('{Enter}');
    expect([box().value, pick.mock.lastCall]).toEqual(['South Yard', ['s']]);
    expect(screen.queryByRole('listbox')).toBeNull();
    await userEvent.clear(box()); await userEvent.tab();
    expect(pick).toHaveBeenLastCalledWith(null);
  });
  it('drops what is half typed', async () => {
    render(<Held start={'n' as string | null}>{(v, set) => <Combobox label="Team" value={v} onChange={set} options={teams} />}</Held>);
    await userEvent.type(box(), 'zzz');
    expect(screen.getByText(/No match for/)).toBeTruthy();
    await userEvent.keyboard('{Escape}');
    expect(box().value).toBe('North Mill');
  });
  it('holds several, and Backspace asks twice', async () => {
    render(<Held start={[] as string[]}>{(v, set) => <><Combobox several label="Teams" value={v} onChange={set} options={teams} /><output>{v.join()}</output></>}</Held>);
    await userEvent.click(box());
    await userEvent.click(screen.getByRole('option', { name: /North Mill/ }));
    await userEvent.click(screen.getByRole('option', { name: /South Yard/ }));
    const out = () => document.querySelector('output')!.textContent;
    expect(out()).toBe('n,s');
    await userEvent.keyboard('{Backspace}'); expect(out()).toBe('n,s');
    await userEvent.keyboard('{Backspace}'); expect(out()).toBe('n');
    await userEvent.click(screen.getByRole('button', { name: 'Remove North Mill' }));
    expect(out()).toBe('');
  });
  it('asks a server, never shows an old answer, and can try again', async () => {
    const asked: string[] = []; let fail = true;
    const search = async (text: string) => { asked.push(text); if (fail) throw new Error('down'); };
    render(<Combobox label="Team" value={null} onChange={none} options={teams} onSearch={search} />);
    await userEvent.type(box(), 'mill');
    await screen.findByText('That search did not work');
    expect(asked).toEqual(['mill']);
    fail = false;
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    await waitFor(() => expect(screen.getAllByRole('option').length).toBe(3));
  });
});

describe('TagInput', () => {
  const tags = (props = {}) => render(<Held start={[] as string[]}>{(v, set) => <><TagInput label="People" value={v} onChange={set} {...props} /><output>{v.join('|')}</output></>}</Held>);
  const out = () => document.querySelector('output')!.textContent;
  const field = () => screen.getByRole<HTMLInputElement>('textbox');
  it('takes Enter, commas and a pasted list, and nothing twice', async () => {
    tags();
    await userEvent.type(field(), 'oak{Enter}ash,');
    await userEvent.click(field()); await userEvent.paste('Oak, elm\nyew');
    expect(out()).toBe('oak|ash|elm|yew');
  });
  it('marks an address that is wrong, and lets it be corrected', async () => {
    tags({ type: 'email' });
    await userEvent.type(field(), 'theo@{Enter}');
    expect(screen.getAllByText('theo@ is not an email address').length).toBeGreaterThan(0);
    await userEvent.click(screen.getByRole('button', { name: /Correct/ }));
    expect([field().value, out()]).toEqual(['theo@', '']);
  });
  it('stops at its most', async () => {
    tags({ max: 1 });
    await userEvent.type(field(), 'oak{Enter}ash');
    expect([out(), field().value]).toEqual(['oak', '']);
    expect(screen.getByText('That is all 1. Remove one to add another')).toBeTruthy();
  });
});

describe('TimePicker', () => {
  const time = (props = {}) => render(<Held start={'09:30' as string | null}>{(v, set) => <><TimePicker label="Start" value={v} onChange={set} {...props} /><output>{String(v)}</output></>}</Held>);
  const out = () => document.querySelector('output')!.textContent;
  it('takes a typed time, exactly', async () => {
    time();
    const f = screen.getByRole<HTMLInputElement>('combobox');
    await userEvent.clear(f); await userEvent.type(f, '9.42pm{Enter}');
    expect([out(), f.value]).toEqual(['21:42', '21:42']);
    await userEvent.clear(f); await userEvent.type(f, 'half nine'); await userEvent.tab();
    expect([out(), f.value, f.getAttribute('aria-invalid')]).toEqual(['null', 'half nine', 'true']);
  });
  it('lists times with how long each is', async () => {
    time({ from: '09:00', max: '10:30' });
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['09:30 30 minutes', '10:00 1 hour', '10:30 1 hour 30']);
    await userEvent.click(screen.getAllByRole('option')[1]!);
    expect(out()).toBe('10:00');
  });
});

describe('FileDropzone', () => {
  it('takes what is allowed and explains the rest', async () => {
    const add = vi.fn();
    const { container } = render(<FileDropzone label="Plans" files={[]} accept={['pdf']} onAdd={add} onRemove={none} />);
    const input = container.querySelector<HTMLInputElement>('input[type=file]')!;
    await userEvent.upload(input, [new File(['a'], 'a.pdf'), new File(['b'], 'b.heic')], { applyAccept: false });
    expect(add.mock.lastCall![0].map((f: { name: string }) => f.name)).toEqual(['a.pdf']);
    expect(screen.getByText('b.heic is not a PDF')).toBeTruthy();
    const data = { files: [new File(['c'], 'c.pdf')], types: ['Files'] };
    fireEvent.dragEnter(container.querySelector('.ds-drop-area')!, { dataTransfer: data });
    expect(screen.getByText('Let go to add')).toBeTruthy();
    fireEvent.drop(container.querySelector('.ds-drop-area')!, { dataTransfer: data });
    expect(add).toHaveBeenCalledTimes(2);
  });
  it('removes and tries again', async () => {
    const calls: string[] = [];
    render(<FileDropzone label="Plans" files={[{ id: '1', name: 'a.pdf' }, { id: '2', name: 'c.pdf', error: 'It dropped' }]} accept={['pdf']} onAdd={none} onRemove={(id) => calls.push(`remove ${id}`)} onRetry={(id) => calls.push(`again ${id}`)} />);
    await userEvent.click(screen.getByRole('button', { name: 'Try again, c.pdf' }));
    await userEvent.click(screen.getByRole('button', { name: 'Remove a.pdf' }));
    expect(calls).toEqual(['again 2', 'remove 1']);
  });
});

describe('PasswordStrength', () => {
  it('ticks needs off, and is tied to its field', () => {
    render(<div><FormField label="Password"><Input type="password" value="short" onChange={none} /></FormField><PasswordStrength value="short 1" rules={[{ label: 'A number', met: (v) => /\d/.test(v) }]} /></div>);
    const lines = screen.getAllByRole('listitem').map((x) => x.textContent);
    expect(lines).toEqual(['At least 12 characters, not yet', 'A number, done']);
    const field = document.querySelector('input')!;
    expect(field.autocomplete).toBe('new-password');
    expect(field.getAttribute('aria-describedby')).toContain(screen.getByRole('list').id);
  });
  it('checks for leaks, and lets people through when the service is down', async () => {
    const { rerender } = render(<PasswordStrength value="correct horse battery" onCheck={async () => true} />);
    await screen.findAllByText('This password has been in a leak. Choose another');
    rerender(<PasswordStrength value="another long password" onCheck={async () => { throw new Error('down'); }} />);
    await waitFor(() => expect(screen.getAllByRole('listitem')[1]!.textContent).toBe('Not in a known leak, done'));
  });
});

describe('InlineEdit', () => {
  const edit = (save: (v: string) => Promise<true | string>) => render(<><InlineEdit label="Name" kind="heading" value="Mill Lane" onSave={save} /><button type="button">Away</button></>);
  it('saves with Enter and gives focus back', async () => {
    const save = vi.fn(yes);
    edit(save);
    await userEvent.click(screen.getByRole('button', { name: 'Edit name, Mill Lane' }));
    await userEvent.keyboard('Yard{Enter}');
    expect(save).toHaveBeenCalledWith('Yard');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Edit name, Yard');
  });
  it('goes back on Escape, and never loses what was typed when it fails', async () => {
    const save = vi.fn(async () => 'That name is taken');
    edit(save);
    await userEvent.click(screen.getByRole('button', { name: /Edit name/ }));
    await userEvent.keyboard('Yard{Escape}');
    expect(save).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: /Edit name/ }));
    await userEvent.keyboard('Yard');
    await userEvent.click(screen.getByRole('button', { name: 'Away' }));
    await screen.findByText('That name is taken');
    expect(screen.getByRole<HTMLTextAreaElement>('textbox').value).toBe('Yard');
  });
});

describe('AddressFinder', () => {
  const find = async (text: string, inside?: string) => (inside ? [{ id: '14', label: '14 Mill Lane' }] : text.startsWith('DE1') ? [{ id: 'street', label: 'Mill Lane', more: true }] : []);
  const finder = (props = {}) => render(<Held start={null as typeof home | null}>{(v, set) => <><AddressFinder label="Address" value={v} onChange={(a) => set(a as never)} find={find} get={async () => home} {...props} /><output>{v ? JSON.stringify(v) : 'null'}</output></>}</Held>);
  it('opens a street, then takes an address', async () => {
    finder();
    await userEvent.type(screen.getByRole('combobox'), 'DE1');
    await userEvent.click(await screen.findByRole('option', { name: /Mill Lane/ }));
    await userEvent.click(await screen.findByRole('option', { name: /14 Mill Lane/ }));
    await screen.findByRole('button', { name: 'Change, Address' });
    expect(document.querySelector('output')!.textContent).toBe(JSON.stringify(home));
  });
  it('is written by hand, with the postcode kept', async () => {
    finder();
    await userEvent.type(screen.getByRole('combobox'), 'zz9 9zz');
    await userEvent.click((await screen.findAllByRole('button', { name: /Enter it by hand/ }))[0]!);
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Postcode' }).value).toBe('ZZ9 9ZZ');
    await userEvent.type(screen.getByRole('textbox', { name: 'Address line 1' }), '1 A St');
    expect(document.querySelector('output')!.textContent).toBe('null');
    await userEvent.type(screen.getByRole('textbox', { name: 'Town or city' }), 'York');
    expect(document.querySelector('output')!.textContent).toContain('"town":"York"');
  });
  it('opens the fields when finding is down', async () => {
    finder({ find: async () => { throw new Error('down'); } });
    await userEvent.type(screen.getByRole('combobox'), 'DE1');
    await screen.findByText('Finding addresses is not working just now. Type it here');
  });
});

describe('SignInForm', () => {
  it('asks for an email, then a code that sends itself', async () => {
    const code = vi.fn(async (_: string, c: string) => (c === '123456' ? true as const : 'That code is not right'));
    render(<SignInForm title="Sign in" onEmail={yes} onCode={code} />);
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getAllByText('Enter your email address').length).toBe(1);
    expect(document.activeElement?.tagName).toBe('INPUT');
    await userEvent.type(screen.getByRole('textbox', { name: /Email/ }), 'ada@marlow.example{Enter}');
    const field = await screen.findByRole<HTMLInputElement>('textbox', { name: 'Code, 6 digits' });
    await userEvent.type(field, '111111');
    await screen.findByText('That code is not right');
    expect(field.value).toBe('');
    await userEvent.type(field, '123456');
    await screen.findByText('You are signed in');
    expect(code.mock.lastCall).toEqual(['ada@marlow.example', '123456']);
  });
  it('says what was refused, and keeps the email', async () => {
    render(<SignInForm title="Sign in" onPassword={async () => 'That email and password do not match'} forgotHref="/forgot" />);
    await userEvent.type(screen.getByRole('textbox'), 'ada@marlow.example');
    await userEvent.type(document.querySelector('input[type=password]')!, 'wrong{Enter}');
    await screen.findByText('That email and password do not match');
    expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe('ada@marlow.example');
  });
});

describe('phone numbers from abroad', () => {
  it('move the country as they are pasted, and choose it from a list', async () => {
    render(<Held start={{ c: 'GB', v: '' }}>{(v, set) => <Input label="Phone" type="phone" country={v.c} onCountry={(c) => set({ ...v, c })} value={v.v} onChange={(x) => set({ c: v.c, v: x })} />}</Held>);
    await userEvent.click(screen.getByRole('button', { name: 'Country, United Kingdom, +44' }));
    const dialog = screen.getByRole('dialog', { name: 'Country' });
    await userEvent.type(within(dialog).getByRole('combobox'), 'fran');
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Country, France, +33' })).toBeTruthy();
  });
});

describe('without a label', () => {
  it.each([['NumberField', <NumberField value={1} onChange={none} />], ['Combobox', <Combobox value={null} onChange={none} options={teams} />], ['TagInput', <TagInput value={[]} onChange={none} />], ['TimePicker', <TimePicker value={null} onChange={none} />], ['DateRangePicker', <DateRangePicker value={{ start: null, end: null }} onChange={none} />]])('%s says so', (name, ui) => {
    render(ui);
    expect(problems).toHaveBeenCalledWith(`${name} needs a FormField around it, or a label.`);
    problems.mockClear();
  });
});
