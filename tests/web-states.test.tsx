import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { DesignSystem, NotificationList, Timeline, TreeView } from '../components/index';

window.matchMedia = ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) as never;
window.CSS ??= {} as never;
window.CSS.escape ??= (x: string) => x;
Element.prototype.scrollIntoView ??= () => {};
afterEach(cleanup);
const no = () => Promise.reject(new Error('no answer'));
const show = (x: ReactNode) => render(<DesignSystem theme="vellum">{x}</DesignSystem>);
const settle = (ms = 50) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
const at = '2026-12-27T10:00:00Z';

test('older things that do not come say so, and the button asks again', async () => {
  const more = vi.fn(no);
  show(<Timeline label="History" items={[{ id: 'a', title: 'Paid', at }]} onMore={more} />);
  fireEvent.click(screen.getByRole('button', { name: 'Show older' }));
  await settle();
  expect(screen.getByRole('alert').textContent).toContain('Older ones could not be shown');
  more.mockImplementation(async () => {});
  fireEvent.click(screen.getByRole('button', { name: 'Show older' }));
  await settle();
  expect(more).toHaveBeenCalledTimes(2);
  expect(screen.queryByRole('alert')).toBeNull();
});
test('a folder that will not open says so, and opening it again asks again', async () => {
  const get = vi.fn(no);
  show(<TreeView label="Files" items={[{ id: 'y', label: '2024', items: null }]} onOpen={() => {}} onFetch={get} />);
  fireEvent.click(screen.getByText('2024'));
  await settle();
  expect(screen.getByText(/Could not be opened/)).toBeTruthy();
  fireEvent.click(screen.getByText('2024'));
  await settle();
  fireEvent.click(screen.getByText('2024'));
  await settle();
  expect(get).toHaveBeenCalledTimes(2);
});
