'use client';
import { useEffect, useId, useLayoutEffect, useRef, type FormEvent, type ReactNode } from 'react';
import { Alert } from '../alert/alert.web';
import { Button } from '../button/button.web';
import { FormField } from '../form-field/form-field.web';
import { Glyph } from '../icon/icon.web';
import { Fill } from '../input/fill';
import { Input } from '../input/input.web';
import { Link } from '../link/link.web';
import { PasswordStrength } from '../password-strength/password-strength.web';
import { Glide } from '../shared/glide.web';
import { leaveBehind, shake, useGrow } from '../shared/motion.web';
import { Text } from '../text/text.web';
import { logos } from './logos';
import './sign-in-form.css';
import type { SignInFormProps } from './sign-in-form.props';
import { digits, useSignIn, words } from './use-sign-in';

/** Six boxes drawn over one field, so a pasted code, a suggested one and a screen reader all see a single answer. */
export function CodeBoxes({ id, value, onChange, wrong, about, misses = 0, done, busy, still }: { id: string; value: string; onChange: (value: string) => void; wrong?: boolean; about?: string | undefined; misses?: number; done?: boolean; busy?: boolean; still?: boolean }) {
  const boxes = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => { if (misses && boxes.current) { shake(boxes.current); field.current?.focus(); } }, [misses]);
  const at = Math.min(value.length, digits - 1);
  return (
    <div ref={boxes} className="ds-code" data-wrong={wrong || undefined} data-done={done || undefined} data-busy={busy || undefined}>
      <Glide look="ring" on={done || busy ? '[data-none]' : `[data-box="${at}"]`} />
      {Array.from({ length: digits }, (_, i) => <span key={i} className="ds-code-box" data-box={i} data-at={i === at || undefined} data-full={!!value[i] || undefined} aria-hidden="true">{value[i] && <span key={value[i]}>{value[i]}</span>}</span>)}
      <input
        ref={field}
        id={id}
        className="ds-code-field"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus={!still}
        maxLength={still ? digits : undefined}
        value={value}
        aria-label={`Code, ${digits} digits`}
        aria-describedby={about}
        aria-invalid={wrong || undefined}
        aria-required
        onChange={(e) => onChange(e.target.value)}
        // The next digit always goes at the end, wherever the box was pressed.
        onSelect={(e) => { const el = e.currentTarget; if (el.selectionStart !== el.value.length || el.selectionEnd !== el.value.length) el.setSelectionRange(el.value.length, el.value.length); }}
      />
    </div>
  );
}

/** One step leaves to the left as the next comes from the right, and the other way on going back. */
function Step({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { const el = ref.current!; return () => leaveBehind(el); }, []);
  return <div ref={ref} className="ds-sign-step">{children}</div>;
}

export function SignInForm(props: SignInFormProps) {
  const { title, mode = 'in', onPassword, forgotHref, accounts, terms, other } = props;
  const id = useId();
  const it = useSignIn(props);
  const view = useRef<HTMLDivElement>(null);
  const was = useRef(it.step);
  const moved = useRef(false);
  if (was.current !== it.step) { was.current = it.step; moved.current = true; }
  useGrow(view);
  // Focus goes to the first thing that is wrong, and back to the email field from the code.
  useEffect(() => { if (it.wrong.email || it.wrong.password) view.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus(); }, [it.wrong]);
  useEffect(() => { if (moved.current && it.step === 'email') view.current?.querySelector<HTMLElement>('.ds-sign-step:not([data-leaving]) input')?.focus(); }, [it.step]);
  const send = (work: () => void) => (e: FormEvent) => { e.preventDefault(); work(); };
  return (
    <div className="ds-sign">
      <div ref={view} className="ds-sign-view" data-way={moved.current ? (it.step === 'code' ? 'on' : 'back') : undefined}>
        {it.step === 'email' ? (
          <Step key="email">
            <Text kind="title" level={1}>{title}</Text>
            {accounts?.length ? (
              <>
                <div className="ds-sign-accounts">
                  {accounts.map((a) => (
                    <button key={a.name} className="ds-sign-account" type="button" onClick={a.onPress}>
                      <svg className="ds-icon" data-size="md" viewBox="0 0 24 24" aria-hidden="true">{logos[a.name].map((p) => <path key={p.d} d={p.d} fill={p.fill ?? 'currentColor'} />)}</svg>
                      Continue with {a.name}
                    </button>
                  ))}
                </div>
                <div className="ds-sign-or">or</div>
              </>
            ) : null}
            <form className="ds-sign-form" noValidate onSubmit={send(() => void it.first())}>
              {it.refused && <Alert tone="negative" title={it.refused} />}
              <FormField label="Email address" {...(it.wrong.email ? { error: it.wrong.email } : {})}>
                <Fill.Provider value={onPassword ? 'username' : undefined}><Input type="email" value={it.email} onChange={it.setEmail} /></Fill.Provider>
              </FormField>
              {onPassword && (
                <div className="ds-sign-password">
                  <FormField label="Password" {...(it.wrong.password ? { error: it.wrong.password } : {})}>
                    <Fill.Provider value={mode === 'up' ? 'new-password' : undefined}><Input type="password" value={it.password} onChange={it.setPassword} /></Fill.Provider>
                  </FormField>
                  {mode === 'up' && <PasswordStrength value={it.password} />}
                  {mode === 'in' && forgotHref && <Text kind="caption"><Link href={forgotHref}>Forgotten your password?</Link></Text>}
                </div>
              )}
              <Button submit size="lg" fullWidth label={onPassword ? words(mode) : 'Continue'} loading={it.busy} />
            </form>
            {mode === 'up' && terms && <div className="ds-sign-terms">{terms}</div>}
            {other && <Text kind="small" tone="muted">{other.label} <Link href={other.href}>{other.link}</Link></Text>}
          </Step>
        ) : (
          <Step key="code">
            <Text kind="title" level={1}>Enter your code</Text>
            <form className="ds-sign-form" noValidate onSubmit={send(() => void it.check())}>
              <p className="ds-sign-sent" id={`${id}-sent`} role="status">If {it.to} can be used here, a six-digit code is on its way to it. <button className="ds-sign-change" type="button" onClick={it.change}>Change</button></p>
              <div className="ds-sign-code">
                <CodeBoxes id={`${id}-code`} value={it.code} onChange={it.setCode} misses={it.misses} busy={it.busy} done={it.done} wrong={!!it.wrong.code} about={`${id}-sent${it.wrong.code ? ` ${id}-wrong` : ''}`} />
                <div className="ds-sign-live" role="status">
                  {it.wrong.code ? <p className="ds-sign-wrong" id={`${id}-wrong`}><Glyph name="error" size="sm" />{it.wrong.code}</p>
                    : it.done ? <p className="ds-sign-done"><Glyph name="check" size="sm" />{mode === 'up' ? 'Your account is ready' : 'You are signed in'}</p> : null}
                </div>
              </div>
              <Button submit size="lg" fullWidth label={words(mode)} loading={it.busy} />
            </form>
            <div className="ds-sign-again">{it.wait ? <Text kind="small" tone="muted" numeric>Send a new code in {it.wait} s</Text> : <Button variant="quiet" size="sm" label="Send a new code" onPress={() => void it.again()} />}</div>
          </Step>
        )}
      </div>
    </div>
  );
}
