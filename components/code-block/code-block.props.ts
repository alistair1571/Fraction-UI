import { useSyncExternalStore } from 'react';
import type { Language } from './paint';

export interface CodeBlockProps {
  code: string | { label: string; code: string }[];
  language?: Language;
  title?: string;
  lines?: number[];
  numbers?: boolean;
}
/** Longer than this, and the rest is behind a button. */
export const most = 20;
export const linesIn = (code: string) => code.replace(/^\n+|\s+$/g, '');

const key = 'ds-version';
const kept = () => (globalThis as { localStorage?: { getItem: (k: string) => string | null; setItem: (k: string, v: string) => void } }).localStorage;
const told = new Set<() => void>();
let chosen: string | undefined;
/** npm, pnpm or yarn: chosen once for every block. */
export function choose(label: string) {
  chosen = label;
  try { kept()?.setItem(key, label); } catch { /* Private windows may refuse. */ }
  told.forEach((tell) => tell());
}
const read = () => { if (chosen === undefined) { try { chosen = kept()?.getItem(key) ?? ''; } catch { chosen = ''; } } return chosen; };
export const useVersion = () => useSyncExternalStore((tell) => { told.add(tell); return () => told.delete(tell); }, read, () => '');
/** The name of the block, for a screen reader. */
export const nameOf = (title: string | undefined, language: Language) => title ?? (language === 'shell' ? 'Command' : 'Code');
export const about = (title: string | undefined, language: Language) => title ?? (language === 'shell' ? 'the command' : 'the code');
