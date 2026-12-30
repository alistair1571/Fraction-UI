'use client';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Button } from '../button/button.web';
import { Link } from '../link/link.web';
import { Fold } from '../shared/fold.web';
import { leaveBehind } from '../shared/motion.web';
import { Switch } from '../switch/switch.web';
import { Text } from '../text/text.web';
import './cookie-consent.css';
import { plainText, type CookieConsentProps } from './cookie-consent.props';

/** The card on its own, for documentation. */
export function CookieCard({ kinds, onChoose, policyHref, allowed, text = plainText, choosing = !!allowed }: Omit<CookieConsentProps, 'open'> & { choosing?: boolean }) {
  const id = useId();
  const ref = useRef<HTMLElement>(null);
  const [more, setMore] = useState(choosing);
  const [on, setOn] = useState<string[]>(allowed ?? []);
  const opened = useRef(more);
  useEffect(() => { if (more && !opened.current) ref.current?.querySelector<HTMLElement>('[role=switch]')?.focus(); opened.current = more; }, [more]);
  return (
    <section ref={ref} className="ds-cookies" aria-labelledby={id}>
      <div className="ds-cookies-words">
        <div id={id}><Text kind="heading" level={2}>Cookies</Text></div>
        <Text kind="small" tone="muted">{text} <Link href={policyHref}>Read more</Link></Text>
      </div>
      <Fold open={more}>
        <ul className="ds-cookies-kinds">
          <li><span className="ds-cookies-kind"><b>Needed</b><span>Keeps you signed in and the site working.</span></span><span className="ds-cookies-always">Always on</span></li>
          {kinds.map((k) => <li key={k.id}><span className="ds-cookies-kind"><b>{k.label}</b><span>{k.detail}</span></span><Switch label={k.label} value={on.includes(k.id)} onChange={(yes) => setOn((was) => (yes ? [...was, k.id] : was.filter((x) => x !== k.id)))} /></li>)}
        </ul>
      </Fold>
      {/* Two answers with the same weight. Refusing is as easy as accepting. */}
      <div className="ds-cookies-answers">
        <Button label={more ? 'Refuse all' : 'Refuse'} variant="secondary" fullWidth onPress={() => onChoose([])} />
        <Button label={more ? 'Save choices' : 'Accept'} variant="secondary" fullWidth onPress={() => onChoose(more ? kinds.map((k) => k.id).filter((x) => on.includes(x)) : kinds.map((k) => k.id))} />
      </div>
      {!more && <button className="ds-cookies-choose" type="button" onClick={() => setMore(true)}>Choose</button>}
    </section>
  );
}

function Place(props: Omit<CookieConsentProps, 'open'>) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { const el = ref.current!; return () => leaveBehind(el); }, []);
  return <div ref={ref} className="ds-cookies-place"><CookieCard {...props} /></div>;
}
export function CookieConsent({ open, ...rest }: CookieConsentProps) {
  return open ? <Place {...rest} /> : null;
}
