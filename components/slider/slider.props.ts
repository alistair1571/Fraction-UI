interface Base {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  show?: (value: number) => string;
  spread?: number[];
  hint?: string;
  look?: 'line' | 'ruler';
  lens?: boolean;
  whole?: boolean;
  disabled?: boolean;
}
/** One number, or the two ends of a range. */
export type SliderProps = Base & (
  | { value: number; onChange: (value: number) => void; onEnd?: (value: number) => void }
  | { value: [number, number]; onChange: (value: [number, number]) => void; onEnd?: (value: [number, number]) => void }
);
/** The same with the two kinds together, for the code inside. */
export type Amount = number | [number, number];
export type AnySlider = Base & { value: Amount; onChange: (value: Amount) => void; onEnd?: (value: Amount) => void };
