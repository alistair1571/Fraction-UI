import { Do, Say } from '../shared/say.web';
import './hero.css';
import { Inside } from './inside.web';
import type { HeroProps } from './hero.props';

export function Hero({ title, text, action, terms, picture, inside, wide = false, wash = false }: HeroProps) {
  return (
    <section className="ds-hero" data-look={inside ? 'inside' : picture ? (wide ? 'above' : 'beside') : 'words'} data-wash={wash || undefined}>
      <div className="ds-hero-in">
        {inside ? <Inside title={title} text={text} action={action} terms={terms} {...inside} /> : <Say title={title} text={text} level={1}><Do action={action} terms={terms} /></Say>}
        {picture && <div className="ds-hero-picture">{picture}</div>}
      </div>
    </section>
  );
}
