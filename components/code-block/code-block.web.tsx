'use client';
import { useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { CopyButton } from '../copy-button/copy-button.web';
import { Glide } from '../shared/glide.web';
import { useGrow, useMoved } from '../shared/motion.web';
import '../shared/mono.css';
import './code-block.css';
import { about, choose, linesIn, most, nameOf, useVersion, type CodeBlockProps } from './code-block.props';
import { paint } from './paint';

export function CodeBlock({ code, language = 'tsx', title, lines, numbers }: CodeBlockProps) {
  const id = useId();
  const wanted = useVersion();
  const list = typeof code === 'string' ? undefined : code;
  const at = Math.max(0, list?.findIndex((x) => x.label === wanted) ?? 0);
  const text = linesIn(typeof code === 'string' ? code : code[at]?.code ?? '');
  const painted = useMemo(() => paint(text, language), [text, language]);
  const [all, setAll] = useState(false);
  const [wide, setWide] = useState(false);
  const moved = useMoved(at);
  const box = useRef<HTMLDivElement>(null);
  const pre = useRef<HTMLPreElement>(null);
  useGrow(box);
  // Only what scrolls needs a place in the Tab order.
  useLayoutEffect(() => {
    const el = pre.current!;
    const look = () => setWide(el.scrollWidth > el.clientWidth + 1);
    look();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(look);
    watch.observe(el);
    return () => watch.disconnect();
  }, [text, all]);
  const long = painted.length > most;
  const shown = long && !all ? painted.slice(0, most) : painted;
  const name = nameOf(title, language);
  const keys = (e: KeyboardEvent<HTMLElement>) => {
    const n = list!.length;
    const way = getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1;
    const to = { ArrowRight: (at + way + n) % n, ArrowLeft: (at - way + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    e.currentTarget.querySelectorAll<HTMLElement>('[role=tab]')[to]!.focus();
    choose(list![to]!.label);
  };
  const copy = <CopyButton look="icon" size="sm" value={text} about={about(title, language)} />;
  const head = title !== undefined || !!list;
  return (
    <div className="ds-snip" data-bare={!head || undefined}>
      {head ? (
        <div className="ds-snip-head">
          {title !== undefined && <span className="ds-snip-title">{title}</span>}
          {list && (
            <div className="ds-snip-versions" role="tablist" aria-label={`Versions of ${about(title, language)}`} onKeyDown={keys}>
              <Glide on='[aria-selected="true"]' />
              {list.map((x, i) => <button key={x.label} className="ds-snip-version" type="button" role="tab" id={`${id}-${i}`} aria-selected={i === at} aria-controls={`${id}-code`} tabIndex={i === at ? 0 : -1} onClick={() => choose(x.label)}>{x.label}</button>)}
            </div>
          )}
          <span className="ds-snip-copy">{copy}</span>
        </div>
      ) : <span className="ds-snip-copy">{copy}</span>}
      <div ref={box} className="ds-snip-box" {...(list ? { role: 'tabpanel', id: `${id}-code`, 'aria-labelledby': `${id}-${at}` } : {})}>
        <pre ref={pre} className="ds-snip-pre ds-mono" data-picked={lines?.length ? true : undefined} {...(wide ? { tabIndex: 0, role: 'region', 'aria-label': name } : {})}>
          <code key={at} data-new={moved || undefined}>
            {shown.map((line, i) => (
              <span key={i} className="ds-snip-line" data-on={lines?.includes(i + 1) || undefined}>
                {numbers && <span className="ds-snip-number" aria-hidden="true" data-n={i + 1} style={{ minWidth: `${String(painted.length).length}ch` }} />}
                {language === 'shell' && !!line.length && line[0]!.kind !== 'quiet' && <span className="ds-snip-number" aria-hidden="true" data-n="$" />}
                <span>{line.map((b, k) => (b.kind === 'strong' ? <b key={k}>{b.text}</b> : b.kind ? <i key={k}>{b.text}</i> : b.text))}{'\n'}</span>
              </span>
            ))}
          </code>
        </pre>
      </div>
      {long && !all && <button className="ds-snip-all" type="button" onClick={() => { setAll(true); pre.current!.focus({ preventScroll: true }); }}>Show all {painted.length} lines</button>}
    </div>
  );
}
