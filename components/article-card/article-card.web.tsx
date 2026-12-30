'use client';
import { useEffect, type MouseEvent } from 'react';
import { Anchor } from '../shared/anchor.web';
import { carried, ready } from '../shared/carry.web';
import { useRouter } from '../shared/provider.web';
import { Skeleton } from '../skeleton/skeleton.web';
import './article-card.css';
import { factsOf, type ArticleCardProps } from './article-card.props';

export function ArticleCard({ title, href, date, about, intro, picture, minutes, line = false, first = false, read = false, level = 3, loading = false, opens = true }: ArticleCardProps) {
  const router = useRouter();
  useEffect(() => { if (opens) ready(); }, [opens]);
  // It stays a real link. A plain press takes the picture and the title along.
  const enter = (e: MouseEvent<HTMLAnchorElement>) => { if (opens) carried(e, href, title, router); };
  const Heading = `h${level}` as const;
  const look = line ? 'line' : first ? 'first' : 'picture';
  const facts = factsOf({ ...(about ? { about } : {}), ...(date ? { date } : {}), ...(minutes ? { minutes } : {}) });
  return (
    <div className="ds-story">
      {loading ? (
        <div className="ds-story-in" data-look={look} data-picture={!line || undefined}>
          {!line && <span className="ds-story-picture" />}
          <Skeleton label="Loading" shape="text" count={2} />
        </div>
      ) : (
        <article className="ds-story-in" data-look={look} data-picture={picture ? true : undefined} data-read={read || undefined}>
          {picture && <span className="ds-story-picture" data-carry="picture"><img src={picture.src} alt={picture.alt} loading={first ? 'eager' : 'lazy'} decoding="async" /></span>}
          <div className="ds-story-words">
            <Heading className="ds-story-title"><Anchor href={href} onClick={enter}><span data-carry="title">{title}</span>{read && <span className="ds-hidden"> (read)</span>}</Anchor></Heading>
            {facts && <p className="ds-story-facts">{facts}</p>}
            {intro && first && <p className="ds-story-intro">{intro}</p>}
          </div>
        </article>
      )}
    </div>
  );
}
