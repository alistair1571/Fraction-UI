export interface StepperProps {
  label: string;
  steps: { label: string; detail?: string; problem?: string }[];
  current: number;
  onStep?: (step: number) => void;
  direction?: 'across' | 'down';
}
/** Where one step stands, for the eye and in words. */
export function stateOf({ steps, current }: Pick<StepperProps, 'steps' | 'current'>, i: number) {
  const s = steps[i]!;
  const state = i === current ? 'now' : i < current ? 'done' : 'todo';
  const words = s.problem ? s.problem : { now: 'current', done: 'done', todo: 'to come' }[state];
  return { state, words: `Step ${i + 1} of ${steps.length}, ${s.label}, ${words}` } as const;
}
/** One line for all of it. */
export const brief = ({ steps, current }: Pick<StepperProps, 'steps' | 'current'>) => (current >= steps.length ? `All ${steps.length} steps done` : `Step ${current + 1} of ${steps.length}`);
