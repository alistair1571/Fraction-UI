'use client';
import { useLayoutEffect, useRef } from 'react';
import { Breadcrumb } from '../breadcrumb/breadcrumb.web';
import { Button } from '../button/button.web';
import { Menu } from '../menu/menu.web';
import { leaveBehind, useLanding, useMoved } from '../shared/motion.web';
import { useNarrow } from '../shared/size.web';
import './page-header.css';
import { sorted, type PageHeaderProps } from './page-header.props';

/** New words cross over the old ones. */
function Words({ text, moved }: { text: string; moved: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => { const el = ref.current!; return () => leaveBehind(el); }, []);
  return <span ref={ref} className="ds-head-in" data-moved={moved || undefined}>{text}</span>;
}

export function PageHeader({ title, detail, crumbs, status, actions, below, stays }: PageHeaderProps) {
  const head = useRef<HTMLElement>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  const acts = useRef<HTMLDivElement>(null);
  const slim = useRef<HTMLDivElement>(null);
  const narrow = useNarrow();
  const moved = useMoved(title);
  useLanding(h1, title);
  // How far the title has to go before it is under the bar. The browser does the rest on each frame.
  useLayoutEffect(() => {
    const el = head.current!;
    const measure = () => {
      const set = (name: string, px: number) => el.style.setProperty(name, `${Math.max(0, px)}px`);
      set('--ds-acts', acts.current?.offsetWidth ?? 0);
      if (!stays) return;
      let box: Element | null = el.parentElement;
      while (box && box !== document.body && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
      const page = !box || box === document.body;
      // Where the header starts, whether or not it is held in place now.
      el.style.position = 'relative';
      const top = page ? el.getBoundingClientRect().top + scrollY : el.getBoundingClientRect().top - box!.getBoundingClientRect().top + box!.scrollTop;
      el.style.position = '';
      const at = h1.current!.offsetTop;
      set('--ds-high', el.offsetHeight);
      set('--ds-from', top + at - (slim.current?.offsetHeight ?? 0) * 0.5);
      set('--ds-to', top + at + h1.current!.offsetHeight * 0.7);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    if (acts.current) watch.observe(acts.current);
    return () => watch.disconnect();
  }, [stays, title, narrow]);
  // Where the browser cannot tie it to the scroll, it changes once, when the title has gone.
  useLayoutEffect(() => {
    if (!stays || typeof IntersectionObserver === 'undefined' || CSS.supports?.('animation-timeline', 'scroll()')) return;
    const watch = new IntersectionObserver(([e]) => { head.current?.toggleAttribute('data-gone', !e!.isIntersecting && e!.boundingClientRect.top < 100); }, { rootMargin: '-48px 0px 0px' });
    watch.observe(h1.current!);
    return () => watch.disconnect();
  }, [stays]);

  const phone = narrow ? sorted(actions, Button, Menu) : undefined;
  const inBar = phone ? <>{phone.others}{phone.items.length > 0 && <Menu label="More" about={title} items={phone.items} />}</> : actions;
  const any = phone ? phone.others.length + phone.items.length > 0 : !!actions;
  const doing = any && <div ref={acts} className="ds-head-acts">{inBar}</div>;
  return (
    <header ref={head} className="ds-head" data-stays={stays || undefined} data-crumbs={crumbs?.length ? true : undefined}>
      {stays && <div ref={slim} className="ds-head-slim"><span className="ds-head-small" aria-hidden="true">{title}</span>{doing}</div>}
      {crumbs && crumbs.length > 0 && <Breadcrumb items={crumbs} current={title} />}
      <div className="ds-head-line">
        <div className="ds-head-words">
          <div className="ds-head-title">
            <h1 ref={h1} tabIndex={-1}>{title ? <Words key={title} text={title} moved={moved} /> : <><span className="ds-head-wait" /><span className="ds-hidden">Loading</span></>}</h1>
            {status}
          </div>
          {detail && <p className="ds-head-detail">{detail}</p>}
        </div>
        {!stays && doing}
      </div>
      {below && <div className="ds-head-below">{below}</div>}
      {phone?.main && <div className="ds-head-main">{phone.main}</div>}
    </header>
  );
}
