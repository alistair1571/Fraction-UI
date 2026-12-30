'use client';
import { useEffect, useRef } from 'react';
import { Button } from '../button/button.web';
import { CopyButton } from '../copy-button/copy-button.web';
import { Link } from '../link/link.web';
import { useLanding } from '../shared/motion.web';
import './error-page.css';
import { back, useAgain, words, type ErrorPageProps } from './error-page.props';

export function ErrorPage(props: ErrorPageProps) {
  const { kind, other, reference } = props;
  const usual = words[kind];
  const title = props.title ?? usual.title;
  const action = props.action ?? usual.action;
  const h1 = useRef<HTMLHeadingElement>(null);
  const { failed, online, press, connected } = useAgain(props, () => location.reload());
  useLanding(h1, title, true);
  // The browser's tab says it too.
  useEffect(() => { const was = document.title; document.title = title; return () => { if (document.title === title) document.title = was; }; }, [title]);
  useEffect(() => { const on = () => connected.current(); window.addEventListener('online', on); return () => window.removeEventListener('online', on); }, []);
  return (
    <section className="ds-oops">
      <div className="ds-oops-words">
        <h1 ref={h1} tabIndex={-1}><span key={String(online)} data-back={online || undefined}>{online ? back.title : title}</span></h1>
        <p>{props.detail ?? usual.detail}</p>
      </div>
      <div className="ds-oops-ways">
        <Button label={action.label} loading={online} {...(action.href !== undefined ? { href: action.href } : { onPress: press, ...(kind === 'closed' ? { doneLabel: 'Asked' } : {}) })} />
        {other && <Link href={other.href}>{other.label}</Link>}
      </div>
      <p className="ds-oops-again" role="status">{online ? <span className="ds-hidden">{back.title}</span> : failed && <span key={failed}>{failed}</span>}</p>
      {reference && <p className="ds-oops-reference">Reference {reference}<CopyButton value={reference} about="the reference" look="icon" size="sm" /></p>}
    </section>
  );
}
