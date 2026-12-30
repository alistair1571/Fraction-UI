import { useEffect, useRef, useState } from 'react';
import { doneFor, type OnPress } from './button.props';

/** Follows a press that takes time: busy until its promise ends, then done for a moment if it gave true. */
export function usePress(onPress?: OnPress) {
  const [state, setState] = useState<'busy' | 'done'>();
  const live = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { live.current = true; return () => { live.current = false; clearTimeout(timer.current); }; }, []);
  const press = () => {
    const result = onPress?.();
    if (!(result instanceof Promise)) return;
    clearTimeout(timer.current);
    setState('busy');
    // An error still reaches the console and any error reporting. It only never counts as done.
    void result.finally(() => { if (live.current) setState(undefined); }).then((worked) => {
      if (!live.current || worked !== true) return;
      setState('done');
      timer.current = setTimeout(() => setState(undefined), doneFor);
    });
  };
  return { press, busy: state === 'busy', done: state === 'done' };
}
