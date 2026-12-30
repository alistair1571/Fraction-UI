'use client';
import { useId, type CSSProperties } from 'react';
import { Anchor } from '../shared/anchor.web';
import './site-footer.css';
import type { SiteFooterProps } from './site-footer.props';

const Places = ({ of, label }: { of: { label: string; href: string }[]; label: string }) => (
  <ul className="ds-foot-list" aria-labelledby={label}>{of.map((x) => <li key={x.href}><Anchor href={x.href}>{x.label}</Anchor></li>)}</ul>
);

export function SiteFooter({ name, links, groups, contact, legal, legalLinks, children }: SiteFooterProps) {
  const id = useId();
  const small = !groups?.length;
  const law = (legal || legalLinks?.length) && (
    <div className="ds-foot-legal">
      {legal && <p>{legal}</p>}
      {legalLinks?.length ? <><span className="ds-hidden" id={`${id}-law`}>Legal</span><Places of={legalLinks} label={`${id}-law`} /></> : null}
    </div>
  );
  return (
    <footer className="ds-foot" data-small={small || undefined}>
      <div className="ds-foot-in">
        <div className="ds-foot-main" style={{ '--ds-cols': groups?.length ?? 0 } as CSSProperties}>
          <div className="ds-foot-who">
            <p className="ds-foot-name" id={`${id}-name`}>{name}</p>
            {contact?.length ? <Places of={contact} label={`${id}-name`} /> : null}
            {!small && children && <div className="ds-foot-more">{children}</div>}
          </div>
          {small
            ? links?.length ? <nav aria-label="Footer"><Places of={links} label={`${id}-name`} /></nav> : null
            : groups!.map((g, i) => <nav key={g.label} aria-labelledby={`${id}-${i}`}><p className="ds-foot-label" id={`${id}-${i}`}>{g.label}</p><Places of={g.links} label={`${id}-${i}`} /></nav>)}
          {small && law}
          {small && children && <div className="ds-foot-more">{children}</div>}
        </div>
        {!small && law}
      </div>
    </footer>
  );
}
