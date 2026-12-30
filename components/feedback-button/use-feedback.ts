import { useEffect, useRef, useState } from 'react';
import { nothing, refused, thanksFor, type FeedbackButtonProps } from './feedback-button.props';

/** What has been written and how sending it went. The words are kept until they are sent, or the page is left. */
export function useFeedback({ onSend, answers }: Pick<FeedbackButtonProps, 'onSend' | 'answers'>) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [text, write] = useState('');
  const [answer, setAnswer] = useState<string>();
  const [missing, setMissing] = useState<string>();
  const [failed, setFailed] = useState<string>();
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  useEffect(() => { if (!sent || !open) return; const timer = setTimeout(() => setOpen(false), thanksFor); return () => clearTimeout(timer); }, [sent, open]);
  const send = async () => {
    if (busy || sent) return;
    // An answer is enough by itself.
    if (!text.trim() && answer === undefined) { setMissing(nothing); return; }
    setFailed(undefined);
    setBusy(true);
    let ok = false;
    try { ok = (await onSend({ ...(answer === undefined ? {} : { answer }), text: text.trim() })) === true; } catch { ok = false; }
    if (!live.current) return;
    setBusy(false);
    if (!ok) { setFailed(refused); return; }
    setSent(true);
    write('');
    setAnswer(undefined);
  };
  return {
    open, sent, busy, text, answer, missing, failed, send,
    /** The field comes at once, or after an answer. */
    writes: !answers?.length || answer !== undefined,
    show: () => { setSent(false); setFailed(undefined); setMissing(undefined); setOpen(true); },
    close: () => { if (!busy) setOpen(false); },
    setText: (x: string) => { write(x); setMissing(undefined); }, choose: setAnswer,
  };
}
