import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState, type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AddressFinder, AvatarUpload, Calendar, Combobox, DateRangePicker, DesignSystem, FileDropzone, FormField, InlineEdit, Input, NumberField, PasswordStrength, SignInForm, Slider, TagInput, TimePicker, type Pick } from '../components/index.native';
import { vellum } from '../dist/vellum.native';

const problems = vi.spyOn(console, 'error');
// React Native for web warns about props that only the real one knows.
afterEach(() => { vi.useRealTimers(); cleanup(); const own = problems.mock.calls.map((c) => String(c[0])).filter((x) => /needs a|Pass (pick|copy)|same key/.test(x)); problems.mockClear(); expect(own).toEqual([]); });
function Held<T>({ start, children }: { start: T; children: (v: T, set: (v: T) => void) => ReactNode }) { const [v, set] = useState(start); return children(v, set); }
const none = () => {};
const yes = async () => true as const;
const show = (ui: ReactNode, pick?: Pick) => render(<DesignSystem theme={vellum} mode="light" {...(pick ? { pick } : {})}>{ui}</DesignSystem>);
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const type = (name: string | RegExp, value: string) => fireEvent.change(screen.getByRole('textbox', { name }), { target: { value } });
const out = () => document.querySelector('output')!.textContent;
const teams = [{ value: 'n', label: 'North Mill', detail: 'Derby' }, { value: 's', label: 'South Yard' }];
const home = { line1: '14 Mill Lane', town: 'Derby', postcode: 'DE1 2AB' };

describe('days and times', () => {
  it('chooses a day, and offers the next free one', () => {
    const pick = vi.fn();
    show(<Calendar label="Visit" value="2030-03-06" onChange={pick} nextFree="2030-05-07" unavailable={(d) => d < '2030-05-07' && d > '2030-03-20'} />);
    press('Thursday 7 March 2030');
    expect(pick).toHaveBeenCalledWith('2030-03-07');
    press('Next month');
    expect(screen.getByText('No free days in April 2030')).toBeTruthy();
    press('Next free: Tuesday 7 May');
    expect(screen.getByText('May 2030')).toBeTruthy();
  });
  it('takes a first and a last day', () => {
    show(<Held start={{ start: null, end: null } as { start: string | null; end: string | null }}>{(v, set) => <><DateRangePicker label="Stay" names={['Arrive', 'Leave']} min="2030-03-01" value={v} onChange={set} unavailable={(d) => d === '2030-03-12'} /><output>{`${v.start} ${v.end}`}</output></>}</Held>);
    press('Open calendar');
    press(/ 6 March/);
    expect(screen.getByRole('button', { name: /13 March.*unavailable/ })).toBeTruthy();
    press(/ 9 March/);
    expect(out()).toBe('2030-03-06 2030-03-09');
    expect(screen.getByRole('button', { name: / 7 March.*in between/ })).toBeTruthy();
  });
  it('takes a typed time, or one from the list', () => {
    show(<Held start={'09:30' as string | null}>{(v, set) => <><TimePicker label="End" from="09:00" value={v} onChange={set} /><output>{v}</output></>}</Held>);
    press('Open times');
    fireEvent.click(screen.getByRole('radio', { name: '10:30, 1 hour 30' }));
    expect(out()).toBe('10:30');
    type('End', '9.42pm');
    expect(out()).toBe('21:42');
  });
});

describe('numbers', () => {
  it('step, and are put right on leaving', () => {
    show(<Held start={2 as number | null}>{(v, set) => <><NumberField label="Guests" value={v} onChange={set} min={1} max={8} /><output>{v}</output></>}</Held>);
    press('More, Guests');
    expect(out()).toBe('3');
    type('Guests', '12');
    fireEvent.blur(screen.getByRole('textbox'));
    expect(out()).toBe('8');
  });
  it('slide, with each handle told apart', () => {
    show(<><Slider label="Save" value={450} max={2000} onChange={none} show={(n) => `£${n}`} /><Slider label="Price" value={[10, 40]} onChange={none} /></>);
    expect(screen.getAllByRole('slider').map((s) => s.getAttribute('aria-label'))).toEqual(['Save', 'Price, lowest', 'Price, highest']);
  });
});

describe('finding', () => {
  it('chooses one, and clears it', () => {
    show(<Held start={null as string | null}>{(v, set) => <><FormField label="Team"><Combobox value={v} onChange={set} options={teams} /></FormField><output>{String(v)}</output></>}</Held>);
    fireEvent.click(screen.getByRole('combobox', { name: 'Team' }));
    type('Team', 'yard');
    expect(screen.getAllByRole('radio').length).toBe(1);
    fireEvent.click(screen.getByRole('radio', { name: 'South Yard' }));
    expect(out()).toBe('s');
    press('Clear Team');
    expect(out()).toBe('null');
  });
  it('holds several', () => {
    show(<Held start={['n']}>{(v, set) => <><Combobox several label="Teams" value={v} onChange={set} options={teams} /><output>{v.join()}</output></>}</Held>);
    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.click(screen.getByRole('checkbox', { name: 'South Yard' }));
    expect(out()).toBe('n,s');
    press('Done');
    press('Remove North Mill');
    expect(out()).toBe('s');
  });
  it('finds an address through its street', async () => {
    const find = async (text: string, inside?: string) => (inside ? [{ id: '14', label: '14 Mill Lane' }] : text ? [{ id: 'street', label: 'Mill Lane', more: true }] : []);
    show(<Held start={null as typeof home | null}>{(v, set) => <AddressFinder label="Address" value={v} onChange={(a) => set(a as never)} find={find} get={async () => home} />}</Held>);
    fireEvent.click(screen.getByRole('combobox', { name: 'Address' }));
    type('Address', 'DE1');
    fireEvent.click(await screen.findByRole('button', { name: 'Mill Lane' }));
    fireEvent.click(await screen.findByRole('radio', { name: '14 Mill Lane' }));
    await screen.findByRole('button', { name: 'Change, Address' });
  });
  it('moves the country of a pasted number', () => {
    const country = vi.fn(); const change = vi.fn();
    show(<Input label="Phone" type="phone" country="GB" onCountry={country} value="" onChange={change} />);
    type('Phone', '+33 6 12 34');
    expect([country.mock.lastCall, change.mock.lastCall]).toEqual([['FR'], ['6 12 34']]);
    press('Country, United Kingdom, +44');
    type('Country', 'germ');
    fireEvent.click(screen.getByRole('radio', { name: 'Germany, +49' }));
    expect(country).toHaveBeenLastCalledWith('DE');
  });
});

describe('text', () => {
  it('becomes tags', () => {
    show(<Held start={[] as string[]}>{(v, set) => <><TagInput type="email" label="People" value={v} onChange={set} /><output>{v.join('|')}</output></>}</Held>);
    type('People', 'ada@marlow.example, theo,');
    expect(out()).toBe('ada@marlow.example|theo');
    expect(screen.getByText('theo is not an email address')).toBeTruthy();
    press(/^theo\. .*Correct it$/);
    expect(out()).toBe('ada@marlow.example');
  });
  it('is edited in place, and kept when saving fails', async () => {
    const save = vi.fn(async (): Promise<true | string> => 'That name is taken');
    show(<InlineEdit label="Name" kind="heading" value="Mill Lane" onSave={save} />);
    press('Edit name, Mill Lane');
    type('Name', 'Yard');
    press('Save, Name');
    await screen.findByText('That name is taken');
    expect(save).toHaveBeenCalledWith('Yard');
    press('Cancel');
    expect(screen.getByRole('button', { name: 'Edit name, Mill Lane' })).toBeTruthy();
  });
  it('shows what a password needs', () => {
    show(<PasswordStrength value="long enough here" rules={[{ label: 'A number', met: (v) => /\d/.test(v) }]} />);
    expect(screen.getByLabelText('At least 12 characters, done')).toBeTruthy();
    expect(screen.getByLabelText('A number, not yet')).toBeTruthy();
  });
});

describe('files and pictures', () => {
  it('come from the pick function', async () => {
    const pick = vi.fn(async () => [{ name: 'a.pdf', size: 5 }, { name: 'b.heic', size: 5 }]); const add = vi.fn();
    show(<FileDropzone label="Plans" files={[{ id: '1', name: 'c.pdf', progress: 0.4 }]} accept={['pdf']} onAdd={add} onRemove={none} />, pick);
    press('Choose files, Plans');
    await screen.findByText('b.heic is not a PDF');
    expect(add.mock.lastCall![0]).toEqual([{ name: 'a.pdf', size: 5 }]);
    expect(pick).toHaveBeenCalledWith({ kind: 'files', accept: ['pdf'], several: true });
    expect(screen.getByRole('progressbar', { name: 'Sending c.pdf' })).toBeTruthy();
  });
  it('are refused when too small, and put back when saving fails', async () => {
    let wide = 90;
    show(<AvatarUpload name="Ada Marlow" onSave={async () => 'That did not save'} />, async () => [{ name: 'a.jpg', uri: 'file:///a.jpg', width: wide, height: 900 }]);
    press('Add a picture, Ada Marlow');
    await screen.findByText('That picture is too small. Choose one at least 200 wide');
    wide = 900;
    press('Add a picture, Ada Marlow');
    await screen.findByText('That did not save');
    expect(screen.getByText('AM')).toBeTruthy();
  });
});

describe('signing in', () => {
  it('goes from an email to a code that sends itself', async () => {
    const code = vi.fn(async (_: string, c: string) => (c === '123456' ? true as const : 'That code is not right'));
    show(<SignInForm title="Sign in" onEmail={yes} onCode={code} accounts={[{ name: 'Google', onPress: none }]} />);
    press('Continue');
    expect(screen.getByText('Enter your email address')).toBeTruthy();
    type(/Email/, 'ada@marlow.example');
    await act(async () => press('Continue'));
    type('Code, 6 digits', '111111');
    await screen.findByText('That code is not right');
    type('Code, 6 digits', '123456');
    await waitFor(() => expect(screen.getByText('You are signed in')).toBeTruthy());
  });
});
