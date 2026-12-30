'use client';
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useWords } from '../shared/letters.web';
import { play } from '../shared/motion.web';
import { Ring } from '../shared/ring.web';
import './progress.css';
import { partOf, type ProgressProps } from './progress.props';

export function Progress({ label, value, max = 100, amount, detail, limit, tone = 'default', look = 'line', result }: ProgressProps) {
  const id = useId();
  const known = value !== undefined;
  const full = known && value >= max;
  // Read aloud when it starts and when it is full, not at every step.
  const [said, setSaid] = useState('');
  useEffect(() => {
    if (limit) return;
    const timer = setTimeout(() => setSaid(full && amount ? `${label}, ${amount}` : label), 50);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new amount is not news
  }, [full, limit, label]);
  if (look !== 'line') return <Small {...{ label, value, max, amount, look, result, id, said }} />;
  return (
    <div className="ds-progress" data-tone={tone}>
      <div className="ds-progress-head">
        <span className="ds-progress-label" id={id}>{label}</span>
        {amount && <span className="ds-progress-amount">{amount}</span>}
      </div>
      <div
        className="ds-progress-line"
        role={limit ? 'meter' : 'progressbar'}
        aria-labelledby={id}
        aria-describedby={detail ? `${id}-detail` : undefined}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={known ? Math.min(max, Math.max(0, value)) : limit ? 0 : undefined}
        aria-valuetext={amount}
      >
        <span className="ds-progress-part" data-unknown={known ? undefined : true} style={known ? ({ '--ds-part': `${partOf(value, max)}%` } as CSSProperties) : undefined} />
      </div>
      {detail && <p className="ds-progress-detail" id={`${id}-detail`}>{detail}</p>}
      {!limit && <span className="ds-hidden" role="status">{said}</span>}
    </div>
  );
}

/** One line of words, with a small ring before them or a light that passes through them. */
function Small({ label, value, max, amount, look, result, id, said }: { label: string; value: number | undefined; max: number; amount: string | undefined; look: 'mark' | 'words'; result: ProgressProps['result']; id: string; said: string }) {
  const words = useRef<HTMLSpanElement>(null);
  const known = value !== undefined;
  useWords(words, label, look === 'mark' ? 'roll' : undefined, true);
  // The light goes on. Only the words under it change, with a fade.
  const last = useRef(label);
  useLayoutEffect(() => { if (last.current !== label && look === 'words' && words.current) play(words.current, [{ opacity: 0 }, { opacity: 1 }], 'effect'); last.current = label; }, [label, look]);
  const bar = result ? {} : { role: 'progressbar', 'aria-labelledby': id, 'aria-valuemin': 0, 'aria-valuemax': max, 'aria-valuenow': known ? Math.min(max, Math.max(0, value)) : undefined, 'aria-valuetext': amount };
  return (
    <div className="ds-progress-small" data-look={look} data-result={result}>
      {look === 'mark' ? (
        <span className="ds-progress-mark" {...bar}>
          <Ring part={known ? partOf(value, max) / 100 : undefined} result={result} />
        </span>
      ) : <span className="ds-hidden" {...bar} />}
      <span ref={words} id={id} className={look === 'mark' ? 'ds-progress-words ds-words' : 'ds-progress-words'}>{label}</span>
      {amount && <span className="ds-progress-amount">{amount}</span>}
      <span className="ds-hidden" role="status">{said}</span>
    </div>
  );
}
