'use client';
import { useId, useState, type ReactNode } from 'react';
import { Button } from '../button/button.web';
import { Do } from '../shared/say.web';
import { halves } from './hero.props';

/** The title in two lines with a strip of the picture between them. They part when people ask to look inside. */
export function Inside({ title, text, action, terms, label, picture }: { title: string; text: string; action: ReactNode; terms?: string | undefined; label: string; picture: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const [first, second] = halves(title);
  return (
    <div className="ds-say ds-hero-parts" data-open={open || undefined}>
      <h1 className="ds-hidden">{title.replace('\n', ' ')}</h1>
      <div className="ds-hero-halves">
        <p className="ds-say-title" aria-hidden="true">{first}</p>
        <div className="ds-hero-inside" id={id} inert={!open} aria-hidden={!open || undefined}><div>{picture}</div></div>
        {second && <p className="ds-say-title" aria-hidden="true">{second}</p>}
      </div>
      <p className="ds-say-text">{text}</p>
      <Do action={<>{action}<div className="ds-hero-look" role="group"><Button label={open ? 'Close' : label} size="lg" variant="secondary" onPress={() => setOpen(!open)} /></div></>} terms={terms} />
      <span className="ds-hidden" role="status">{open ? 'The picture is open' : ''}</span>
    </div>
  );
}
