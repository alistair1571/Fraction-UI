import { useEffect, useRef, useState } from 'react';
import type { InlineEditProps } from './inline-edit.props';

/** The text while it is edited, and while the service is being told. */
export function useInlineEdit({ label, value, onSave, placeholder, lines }: InlineEditProps) {
  const [draft, setDraft] = useState<string | null>(null);
  // What was just saved shows until the page gives the new value.
  const [sent, setSent] = useState<{ text: string; from: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [said, setSaid] = useState('');
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  if (sent && !saving && value !== sent.from) setSent(null);
  const shown = sent?.text ?? value;
  const tidy = (x: string) => (lines ? x.replace(/\s+$/, '') : x.replace(/\s+/g, ' ').trim());

  const save = async (): Promise<void> => {
    if (draft === null || saving) return;
    const text = tidy(draft);
    if (!text && placeholder === undefined) { setError(`${label} cannot be empty`); return; }
    setError('');
    setDraft(null);
    if (text === shown) return;
    setSent({ text, from: value });
    setSaving(true);
    let answer: true | string;
    try { answer = await onSave(text); } catch { answer = 'That did not save. Try again'; }
    if (!live.current) return;
    setSaving(false);
    if (answer === true) { setSaid(`${label} saved`); return; }
    // What was typed is never lost.
    setSent(null);
    setDraft(text);
    setError(answer);
  };
  return {
    editing: draft !== null, draft: draft ?? '', shown, saving, error, said,
    edit: () => { if (!saving) { setSaid(''); setDraft(shown); } },
    type: (x: string) => { setDraft(lines ? x : x.replace(/\n/g, ' ')); setError(''); },
    save,
    cancel: () => { setDraft(null); setError(''); },
    /** Leaving saves, but an empty text that may not be empty goes back. */
    leave: () => { if (draft === null) return; if (error || (!tidy(draft) && placeholder === undefined)) { if (!tidy(draft)) { setDraft(null); setError(''); } return; } void save(); },
  };
}
