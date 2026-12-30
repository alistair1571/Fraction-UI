'use client';
import { useState } from 'react';
import './avatar.css';
import type { AvatarProps } from './avatar.props';
import { initials } from './initials';

export function Avatar({ name, src, kind = 'person', size = 'md', announce }: AvatarProps) {
  // Remembers which address loaded or failed, so a new picture starts again from the initials.
  const [loaded, setLoaded] = useState<string>();
  const [failed, setFailed] = useState<string>();
  const done = !!src && loaded === src;
  return (
    <span className="ds-avatar" data-kind={kind} data-size={size} data-picture={done || undefined} {...(announce ? { role: 'img', 'aria-label': name } : { 'aria-hidden': true })}>
      {!done && initials(name, kind, size)}
      {src && failed !== src && (
        <img
          key={src}
          className="ds-avatar-picture"
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          // A picture in the browser's cache can finish before React is listening.
          ref={(el) => { if (el?.complete && el.naturalWidth) setLoaded(src); }}
          onLoad={() => setLoaded(src)}
          onError={() => setFailed(src)}
        />
      )}
    </span>
  );
}
