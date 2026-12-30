'use client';
import { useContext, useEffect, useRef, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { Glyph } from '../icon/icon.web';
import { Grouped } from '../shared/grouped';
import { useAnchor } from '../shared/provider.web';
import { Spinner } from '../shared/spinner.web';
import { useNextWords } from '../shared/letters.web';
import { celebrates } from './burst.web';
import type { ButtonProps } from './button.props';

export type FaceProps = Pick<ButtonProps, 'label' | 'about' | 'href' | 'submit' | 'variant' | 'size' | 'icon' | 'loading' | 'doneLabel' | 'celebrate' | 'disabled' | 'fullWidth'> & {
  busy?: boolean;
  worked?: boolean;
  press?: () => void;
  /** What a Button that asks first adds to it. */
  more?: HTMLAttributes<HTMLButtonElement> & { [data: `data-${string}`]: unknown };
  over?: ReactNode;
  box?: Ref<HTMLButtonElement>;
};

/** How a Button looks. Button and the ones that ask first both draw it. */
export function Face({ label, about, href, submit, variant: look = 'primary', size: own = 'md', icon, loading: waiting, doneLabel, celebrate, disabled, fullWidth, busy, worked, press, more, over, box }: FaceProps) {
  const group = useContext(Grouped);
  const variant = group?.variant ?? look;
  const size = group?.size ?? own;
  const loading = waiting || busy;
  const done = worked && !!doneLabel;
  const anchor = useAnchor(href ?? '');
  const edge = useRef<HTMLElement>(null);
  const words = useRef<HTMLSpanElement>(null);
  useNextWords(edge, words, label);
  useEffect(() => { if (done && celebrate && edge.current) celebrates(edge.current); }, [done, celebrate]);
  const shared = {
    className: 'ds-button',
    'data-variant': variant,
    'data-size': size,
    'data-full': fullWidth || undefined,
    'data-loading': loading || undefined,
    'data-cover': (loading && !icon) || undefined,
    'data-done': done || undefined,
    'data-off': disabled || undefined,
    'aria-label': about ? `${label}, ${about}` : undefined,
    'aria-busy': loading || undefined,
  };
  const content = (
    <>
      {icon && (loading ? <Spinner /> : <Glyph name={icon} />)}
      {doneLabel
        ? <span className="ds-button-words"><span ref={words} className="ds-button-label">{label}</span><span className="ds-button-done" aria-hidden="true"><Glyph name="check" />{doneLabel}</span></span>
        : <span ref={words} className="ds-button-label">{label}</span>}
      {loading && !icon && <span className="ds-button-over"><Spinner /></span>}
      {over}
    </>
  );
  if (href !== undefined) {
    // A link that is off has no address, so it cannot be followed by any route.
    return disabled || loading
      ? <a ref={edge as Ref<HTMLAnchorElement>} {...shared} role="link" aria-disabled="true">{content}</a>
      : <a ref={edge as Ref<HTMLAnchorElement>} {...shared} {...anchor}>{content}</a>;
  }
  const button = (
    <button
      ref={(el) => { edge.current = el; if (typeof box === 'function') box(el); else if (box) box.current = el; }}
      {...shared}
      type={submit ? 'submit' : 'button'}
      disabled={disabled}
      aria-disabled={loading || undefined}
      onClick={(e) => { if (loading) e.preventDefault(); else press?.(); }}
      {...more}
    >
      {content}
    </button>
  );
  return doneLabel ? <>{button}<span className="ds-hidden" role="status">{done ? doneLabel : ''}</span></> : button;
}
