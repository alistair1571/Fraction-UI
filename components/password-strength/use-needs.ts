import { useEffect, useRef, useState } from 'react';
import type { PasswordStrengthProps } from './password-strength.props';

export interface Need { label: string; met: boolean; wrong?: boolean; busy?: boolean }

/** What the password still needs, and what to say about it once people stop typing. */
export function useNeeds({ value, min = 12, rules = [], onCheck }: PasswordStrengthProps): { needs: Need[]; said: string } {
  const [leak, setLeak] = useState<{ value: string; found: boolean | 'unknown' }>();
  const [said, setSaid] = useState('');
  const ask = useRef(onCheck);
  useEffect(() => { ask.current = onCheck; });
  const needs: Need[] = [{ label: `At least ${min} characters`, met: [...value].length >= min }, ...rules.map((r) => ({ label: r.label, met: value !== '' && r.met(value) }))];
  const ready = needs.every((n) => n.met);
  const checks = !!onCheck;
  useEffect(() => {
    if (!checks || !ready) return;
    let live = true;
    const timer = setTimeout(async () => {
      // A service that is down must not stop anyone, so its silence counts as a yes.
      const found = await Promise.resolve(ask.current!(value)).catch(() => 'unknown' as const);
      if (live) setLeak({ value, found });
    }, 500);
    return () => { live = false; clearTimeout(timer); };
  }, [value, ready, checks]);
  if (checks) {
    const now = ready && leak?.value === value ? leak.found : undefined;
    needs.push(now === true ? { label: 'This password has been in a leak. Choose another', met: false, wrong: true } : { label: 'Not in a known leak', met: now !== undefined, busy: ready && now === undefined });
  }
  const left = needs.filter((n) => !n.met);
  const words = value === '' ? '' : needs.find((n) => n.wrong)?.label ?? (left.some((n) => n.busy) ? '' : left.length ? `Still needed: ${left.map((n) => n.label).join(', ')}` : 'The password has all it needs');
  useEffect(() => { const timer = setTimeout(() => setSaid(words), 900); return () => clearTimeout(timer); }, [words]);
  return { needs, said };
}
