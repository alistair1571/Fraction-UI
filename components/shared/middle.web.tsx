import './middle.css';

/** Text that is cut in the middle when it is too long, so its ending still shows: the .pdf of a file, the domain of an email address. */
export function Middle({ text, end = 10 }: { text: string; end?: number }) {
  if (text.length <= end * 2) return <span className="ds-middle">{text}</span>;
  return <span className="ds-middle" title={text}><span className="ds-middle-start">{text.slice(0, -end)}</span><span>{text.slice(-end)}</span></span>;
}
