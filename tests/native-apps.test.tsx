import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState, type ReactNode } from 'react';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { BarChart, DesignSystem, Dialog, EmptyState, FileDropzone, FilterToolbar, FormField, InlineEdit, Input, LineChart, NotificationList, Sheet, Switch, } from '../components/index.native';
import { vellum } from '../dist/vellum.native';

const problems = vi.spyOn(console, 'error');
afterEach(() => { vi.useRealTimers(); cleanup(); const own = problems.mock.calls.map((c) => String(c[0])).filter((x) => /needs a|Pass (pick|copy)|same key|Put DesignSystem|Text strings/.test(x)); problems.mockClear(); expect(own).toEqual([]); });
const wide = (n: number) => { Object.defineProperty(document.documentElement, 'clientWidth', { value: n, configurable: true }); Object.defineProperty(window, 'innerWidth', { value: n, configurable: true }); window.dispatchEvent(new Event('resize')); };
beforeAll(() => wide(390));
afterAll(() => wide(1024));
const none = () => {};
const yes = async () => true as const;
const copy = vi.fn(async () => true);
const show = (ui: ReactNode, more: object = {}) => render(<DesignSystem theme={vellum} mode="light" copy={copy} {...more}>{ui}</DesignSystem>);
const by = (name: string | RegExp) => screen.getByRole('button', { name });
const type = (el: HTMLElement, value: string) => fireEvent.change(el, { target: { value } });
const ago = (days: number) => new Date(Date.now() - days * 86400000).toISOString();

const people = [{ id: 'tom', name: 'Tom Elliot', email: 'tom@marlow.example', role: 'manager' }, { id: 'asha', name: 'Asha Rao', email: 'asha@marlow.example', role: 'owner', me: true }];
const roles = [{ value: 'member', label: 'Member', detail: 'Works on orders' }, { value: 'manager', label: 'Manager', detail: 'Also changes prices' }, { value: 'owner', label: 'Owner', detail: 'Also pays the bill', owner: true }];
const plans = [{ id: 'solo', name: 'Solo', for: 'One person', monthly: 9, yearly: 90, has: ['Orders'] }, { id: 'studio', name: 'Studio', for: 'A small team', monthly: 24, yearly: 240, has: ['Shared calendar'] }];
const pounds = (n: number) => `£${n.toFixed(2)}`;
const mail = [{ id: 'a', title: 'Tom Hartley', detail: 'The worktop', unread: true }, { id: 'b', title: 'Mei Lin', detail: 'Paint' }];

describe('changes to built components, in an app', () => {
  it('Dialog waits for the name', () => {
    const go = vi.fn();
    show(<Dialog open onClose={none} title="Delete it?" typed="Marlow" action={{ label: 'Delete the studio', variant: 'danger', onPress: go }} />);
    fireEvent.click(by('Delete the studio'));
    expect(go).not.toHaveBeenCalled();
    type(screen.getByRole('textbox'), 'marlow');
    fireEvent.click(by('Delete the studio'));
    expect(go).toHaveBeenCalled();
  });
  it('Sheet asks before typed words are lost', () => {
    const close = vi.fn();
    show(<Sheet open unsaved onClose={close} title="Order"><FormField label="Name"><Input value="Tom" onChange={none} /></FormField></Sheet>);
    fireEvent.click(by('Close'));
    expect(close).not.toHaveBeenCalled();
    fireEvent.click(by('Leave'));
    expect(close).toHaveBeenCalled();
  });
  it('the rest are drawn with what is new', () => {
    show(<>
      <EmptyState kind="broken" title="Not loaded" action={{ label: 'Try again', onPress: yes }} />
      <InlineEdit label="Status" value="sent" takes="choice" options={[{ value: 'sent', label: 'Sent' }]} onSave={yes} />
      <FileDropzone label="Photos" accept={['jpg']} files={[{ id: 'p', name: 'bench.jpg', src: '/s.jpg', href: '/l.jpg' }]} onAdd={none} onRemove={none} />
      <FilterToolbar label="Orders" value={{ search: '', on: { due: ['2027-04-01'] }, how: { due: 'before' } }} onChange={none} filters={[{ id: 'due', label: 'Due', takes: 'date' }]} />
      <NotificationList look="bell" unread={3} onRead={none} items={[{ id: '1', title: 'Late', at: ago(0) }]} />
      <LineChart label="Sales" summary="Up" at={['Jan', 'Feb']} lines={[{ name: 'Derby', values: [1, 2] }]} spans={[{ id: 'm', label: 'Month' }, { id: 'y', label: 'Year' }]} span="m" onSpan={none} />
      <BarChart label="Orders" summary="Up" at={['Q1']} bars={[{ name: 'Shop', values: [1] }, { name: 'Online', values: [2] }]} onStacked={none} />
    </>, { pick: async () => [] });
    expect(screen.getByRole('radio', { name: 'Year' })).toBeTruthy();
    expect(by(/3/)).toBeTruthy();
  });
});

