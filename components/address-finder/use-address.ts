import { useRef, useState } from 'react';
import { useSearch } from '../combobox/use-search';
import type { AddressFinderProps } from './address-finder.props';

export type Address = NonNullable<AddressFinderProps['value']>;
export type Found = Awaited<ReturnType<AddressFinderProps['find']>>[number];
const blank: Address = { line1: '', line2: '', town: '', postcode: '' };
const same = (a: Address | null, b: Address | null) => a === b || (!!a && !!b && ['line1', 'line2', 'town', 'postcode'].every((k) => (a[k as keyof Address] ?? '') === (b[k as keyof Address] ?? '')));
export const linesOf = (a: Address) => [a.line1, a.line2, a.town, a.postcode, a.country].filter(Boolean) as string[];
/** The first part that is still needed. */
export const missing = (a: Address): 'line1' | 'town' | 'postcode' | undefined => (['line1', 'town', 'postcode'] as const).find((k) => !a[k].trim());

/** Finding, by hand, or chosen, and what is known so far in each. */
export function useAddress({ value, onChange, find, get }: AddressFinderProps) {
  const [way, setWay] = useState<'find' | 'hand' | 'chosen'>(value ? 'chosen' : 'find');
  const [query, setQuery] = useState<string | null>(null);
  const [found, setFound] = useState<Found[]>([]);
  const [asked, setAsked] = useState('');
  const [inside, setInside] = useState<Found | null>(null);
  const [draft, setDraft] = useState<Address>(value || blank);
  const [getting, setGetting] = useState(false);
  const [down, setDown] = useState(false);
  const [seen, setSeen] = useState(value);
  // Kept when focus leaves, so that going on by hand does not lose it.
  const typed = useRef('');
  const enough = (query ?? '').trim().length >= 3;
  // The page gave another address, or took it away.
  if (value !== seen) { setSeen(value); if (!same(value, missing(draft) ? null : draft)) { setDraft(value || blank); setWay(value ? 'chosen' : 'find'); } }

  const hand = (from?: Partial<Address>) => { setDraft({ ...blank, ...value, ...from }); setQuery(null); setInside(null); setWay('hand'); };
  const failed = () => { setDown(true); hand(guess(query)); };
  const { state, search, stop } = useSearch(async (text) => {
    try { const list = await find(text, inside?.id); setFound(list); setAsked(text); } catch { failed(); }
  }, 300);
  const send = (next: Address | null) => { setSeen(next); onChange(next); };
  return {
    way, query, found: enough || inside ? found : [], inside, draft, getting, down, enough, asked, looking: state === 'looking', busy: state === 'looking' || getting,
    type: (text: string) => { typed.current = text; setQuery(text); if (text.trim().length >= 3 || inside) search(text); else { stop(); setFound([]); } },
    /** Opens a street or a building. */
    into: async (x: Found | null) => {
      setInside(x);
      setGetting(true);
      try { setFound(await find(x ? '' : query ?? '', x?.id)); if (x) setQuery(''); } catch { failed(); }
      setGetting(false);
    },
    choose: async (x: Found) => {
      setGetting(true);
      try { const a = await get(x.id); setDraft(a); setWay('chosen'); setQuery(null); setInside(null); setDown(false); send(a); } catch { failed(); }
      setGetting(false);
    },
    hand: () => hand(guess(typed.current)),
    part: (key: keyof Address, text: string) => { const next = { ...draft, [key]: text }; setDraft(next); const whole = missing(next) ? null : next; if (whole || value) send(whole); },
    change: () => { typed.current = ''; setDown(false); setFound([]); setQuery(null); setWay('find'); },
    keep: () => setWay('chosen'),
    leave: () => { if (way === 'find' && !getting) { setQuery(null); setInside(null); setFound([]); stop(); } },
  };
}
/** What was typed is put where it most likely belongs. */
function guess(text: string | null): Partial<Address> {
  const t = text?.trim();
  if (!t) return {};
  return /^[a-z]{1,2}\d[a-z\d]?\s*(\d[a-z]{2})?$/i.test(t) ? { postcode: t.toUpperCase() } : { line1: t };
}
