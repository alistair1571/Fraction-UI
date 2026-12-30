import { Roll } from '../shared/roll.web';

/** What is being set, and how much. While it is moved the figure simply follows. Rolling digits could not be read at that speed. */
export const Figure = ({ value, show, still }: { value: number; show: (n: number) => string; still: boolean }) => (still ? <span className="ds-roll" aria-hidden="true">{show(value)}</span> : <Roll text={show(value)} value={value} />);
export function Head({ id, label, values, show, still }: { id: string; label: string; values: number[]; show: (n: number) => string; still: boolean }) {
  return (
    <div className="ds-slider-head">
      <span className="ds-slider-label" id={`${id}-label`}>{label}</span>
      <span className="ds-slider-amount">{values.map((n, i) => <span key={i}>{i > 0 && ' to '}<Figure value={n} show={show} still={still} /></span>)}</span>
    </div>
  );
}
export const Hint = ({ id, hint, says }: { id: string; hint: string | undefined; says: boolean }) => (hint ? <p className="ds-slider-hint" id={`${id}-hint`} aria-live={says ? 'polite' : undefined}>{hint}</p> : null);
