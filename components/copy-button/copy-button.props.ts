import { useEffect, useRef, useState } from 'react';
import type { Size } from '../shared/types';

export interface CopyButtonProps {
  value: string;
  about: string;
  look?: 'button' | 'icon';
  size?: Size;
}
export const words = { copied: 'Copied', failed: 'Not copied' } as const;

/** What the button says after a press, and for how long. A refusal stays longer, as there is more to do about it. */
export function useCopied(copy: () => Promise<unknown>) {
  const [state, setState] = useState<keyof typeof words>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; clearTimeout(timer.current); }; }, []);
  const show = (next: keyof typeof words) => {
    if (!live.current) return;
    clearTimeout(timer.current);
    setState(next);
    timer.current = setTimeout(() => setState(undefined), next === 'copied' ? 2000 : 6000);
  };
  return [state, () => { copy().then(() => show('copied'), () => show('failed')); }] as const;
}
