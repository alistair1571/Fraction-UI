'use client';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { NumberField } from '../number-field/number-field.web';
import { Rating } from '../rating/rating.web';
import { enough } from '../rating/rating.props';
import { carried, ready } from '../shared/carry.web';
import { Picture } from '../shared/picture.web';
import { Anchor } from '../shared/anchor.web';
import { useRouter } from '../shared/provider.web';
import { Skeleton } from '../skeleton/skeleton.web';
import { useToast } from '../toast/toast.web';
import './product-card.css';
import { flyTo } from './fly.web';
import { addedSaid, mostColours, priceSaid, useAmount, type ProductCardProps } from './product-card.props';

export function ProductCard(props: ProductCardProps) {
  if (props.loading) return <div className="ds-product" data-line={props.line || undefined}><span className="ds-product-picture" /><Skeleton label="the product" shape="text" count={2} /></div>;
  return <Shown {...props} />;
}
function Shown({ name, href, price, picture, was, detail, rating, colours, count = 0, onAdd, basket, soldOut = false, line = false, level = 3 }: ProductCardProps) {
  const Heading = `h${level}` as const;
  const router = useRouter();
  useEffect(ready, []);
  const [near, setNear] = useState(false);
  const [over, setOver] = useState<string>();
  const [chosen, setChosen] = useState<string>();
  const amount = useAmount(count, onAdd);
  const shot = useRef<HTMLDivElement>(null);
  const toast = useToast();
  const change = async (n: number) => {
    const more = n > amount.value;
    if (await amount.change(n) && more && basket && shot.current && !flyTo(basket, shot.current)) toast({ message: addedSaid(name) });
  };
  const colour = colours?.find((c) => c.name === (over ?? chosen));
  const src = colour?.picture ?? picture.src;
  const shown = colours?.slice(0, mostColours) ?? [];
  const rest = (colours?.length ?? 0) - shown.length;
  const second = picture.second && src === picture.src ? picture.second : undefined;
  return (
    <article className="ds-product" data-line={line || undefined} data-off={soldOut || undefined} data-second={second ? '' : undefined} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setNear(true); }}>
      <div ref={shot} className="ds-product-picture" data-carry="picture">
        <span className="ds-product-first"><Picture src={src} alt={picture.alt} /></span>
        {/* Loaded when the pointer comes near, and not before. */}
        {second && near && <span className="ds-product-second"><Picture src={second} alt="" /></span>}
      </div>
      <div className="ds-product-body">
        <Heading className="ds-product-name"><Anchor href={href} className="ds-product-link" onClick={(e: MouseEvent<HTMLAnchorElement>) => carried(e, href, name, router)}>{name}<span className="ds-hidden">, {priceSaid(price, was, soldOut)}</span></Anchor></Heading>
        <p className="ds-product-price" aria-hidden="true">{soldOut ? <span className="ds-product-out">Sold out</span> : <>{price}{was && <s>{was}</s>}</>}</p>
        {detail && <p className="ds-product-detail">{detail}</p>}
        {rating && rating.count >= enough && <div className="ds-product-rating"><Rating label={`Reviews of ${name}`} value={rating.value} count={rating.count} /></div>}
        {shown.length > 0 && (
          <div className="ds-product-colours" role="group" aria-label={`Colours of ${name}`} onPointerLeave={() => setOver(undefined)}>
            {shown.map((c) => <button key={c.name} type="button" aria-label={c.name} title={c.name} aria-pressed={chosen === c.name} style={{ '--ds-swatch': c.swatch } as never} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOver(c.name); }} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) setOver(c.name); }} onBlur={() => setOver(undefined)} onClick={() => setChosen(chosen === c.name ? undefined : c.name)} />)}
            {rest > 0 && <span>{`+${rest}`}<span className="ds-hidden"> more colours</span></span>}
          </div>
        )}
        {onAdd && !soldOut && <div className="ds-product-add"><NumberField add="Add" size="sm" label={name} min={0} value={amount.value} saving={amount.saving} onChange={(n) => void change(n ?? 0)} />{amount.failed && <p role="alert">That was not saved. Try again.</p>}</div>}
      </div>
    </article>
  );
}
