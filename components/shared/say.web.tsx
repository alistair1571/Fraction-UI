import type { ReactNode } from 'react';
import './say.css';

/** The words of a section on a website: a serif sentence, plain fact under it, and what comes next. */
export function Say({ title, text, level = 2, children }: { title: string; text?: string | undefined; level?: 1 | 2 | 3; children?: ReactNode }) {
  const Heading = `h${level}` as const;
  return (
    <div className="ds-say">
      <Heading className="ds-say-title">{title}</Heading>
      {text && <p className="ds-say-text">{text}</p>}
      {children}
    </div>
  );
}

/** The one thing to do, with what it costs or starts beside it. */
export const Do = ({ action, terms }: { action: ReactNode; terms?: string | undefined }) => <div className="ds-say-do">{action}{terms && <p className="ds-say-terms">{terms}</p>}</div>;
