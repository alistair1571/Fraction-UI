import { useEffect, useRef, useState } from 'react';

export interface ProductCardProps {
  name: string;
  href: string;
  price: string;
  picture: { src: string; alt: string; second?: string };
  was?: string;
  detail?: string;
  rating?: { value: number; count: number };
  colours?: { name: string; swatch: string; picture?: string }[];
  count?: number;
  onAdd?: (count: number) => Promise<boolean | void> | void;
  basket?: string;
  soldOut?: boolean;
  line?: boolean;
  level?: 2 | 3 | 4;
  loading?: boolean;
}
export const addedSaid = (name: string) => `${name} is in the basket`;
/** More colours than this are counted. */
export const mostColours = 5;
export const priceSaid = (price: string, was: string | undefined, soldOut: boolean) => (soldOut ? 'Sold out' : was ? `now ${price}, was ${was}` : price);
/** The number moves at once, and goes back if it was not saved. */
export function useAmount(count: number, onAdd: ProductCardProps['onAdd']) {
  const [value, setValue] = useState(count);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const last = useRef(0);
  const kept = useRef(count);
  useEffect(() => { kept.current = count; if (!saving) setValue(count); }, [count, saving]);
  /** True once it is really there. */
  const change = async (n: number): Promise<boolean> => {
    const turn = ++last.current;
    setValue(n);
    setFailed(false);
    const answer = onAdd?.(n);
    if (!(answer instanceof Promise)) return true;
    setSaving(true);
    const ok = await answer.then((x) => x !== false, () => false);
    if (turn !== last.current) return ok;
    setSaving(false);
    if (!ok) { setValue(kept.current); setFailed(true); }
    return ok;
  };
  return { value, saving, failed, change };
}
