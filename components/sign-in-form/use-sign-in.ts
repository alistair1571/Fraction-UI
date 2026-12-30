import { useEffect, useRef, useState } from 'react';
import type { SignInFormProps } from './sign-in-form.props';

const address = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const down = 'That did not work. Check your connection and try again';
export const digits = 6;
export const words = (mode: 'in' | 'up') => (mode === 'up' ? 'Create account' : 'Sign in');

/** Every step of signing in. The page draws it, and this decides what happens. */
export function useSignIn({ mode = 'in', onEmail, onCode, onPassword }: SignInFormProps) {
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmailText] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCodeText] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [refused, setRefused] = useState('');
  const [wrong, setWrong] = useState<{ email?: string; password?: string; code?: string }>({});
  // Counts every wrong code, so that each one shakes.
  const [misses, setMisses] = useState(0);
  const [wait, setWait] = useState(0);
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  useEffect(() => { if (!wait) return; const timer = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(timer); }, [wait]);

  const ask = async (work: () => Promise<true | string>): Promise<true | string> => {
    setBusy(true);
    let answer: true | string;
    try { answer = await work(); } catch { answer = down; }
    if (live.current) setBusy(false);
    return answer;
  };
  const to = email.trim();
  const first = async () => {
    if (busy) return;
    const next = {
      ...(address.test(to) ? {} : { email: to ? 'That does not look like an email address, such as name@example.com' : 'Enter your email address' }),
      ...(onPassword && !password ? { password: mode === 'up' ? 'Choose a password' : 'Enter your password' } : {}),
    };
    setWrong(next);
    setRefused('');
    if (next.email || next.password) return;
    const answer = await ask(() => (onPassword ? onPassword(to, password) : onEmail!(to)));
    if (!live.current) return;
    if (answer !== true) setRefused(answer);
    else if (onPassword) setDone(true);
    else { setCodeText(''); setWait(30); setStep('code'); }
  };
  const check = async (text: string) => {
    if (busy || done) return;
    if (text.length < digits) { setWrong({ code: `Enter all ${digits} digits` }); return; }
    setWrong({});
    const answer = await ask(() => onCode!(to, text));
    if (!live.current) return;
    if (answer === true) { setDone(true); return; }
    setCodeText('');
    setWrong({ code: answer });
    setMisses((n) => n + 1);
  };
  return {
    step, email, password, code, busy, done, refused, wrong, misses, wait, to, first,
    setEmail: (x: string) => { setEmailText(x); if (wrong.email) setWrong(({ email: _, ...rest }) => rest); },
    setPassword: (x: string) => { setPassword(x); if (wrong.password) setWrong(({ password: _, ...rest }) => rest); },
    /** The last digit sends it. */
    setCode: (x: string) => { const next = x.replace(/\D/g, '').slice(0, digits); if (busy || done || next === code) return; setCodeText(next); if (next && wrong.code) setWrong({}); if (next.length === digits) void check(next); },
    check: () => check(code),
    again: async () => { if (busy || wait) return; setWrong({}); const answer = await ask(() => onEmail!(to)); if (!live.current) return; if (answer === true) { setCodeText(''); setWait(30); } else setWrong({ code: answer }); },
    change: () => { setStep('email'); setCodeText(''); setWrong({}); setRefused(''); },
  };
}
