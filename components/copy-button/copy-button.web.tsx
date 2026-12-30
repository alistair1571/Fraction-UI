'use client';
import '../button/button.css';
import '../icon-button/icon-button.css';
import { Glyph } from '../icon/icon.web';
import './copy-button.css';
import { useCopied, words, type CopyButtonProps } from './copy-button.props';

const write = async (value: string) => { await navigator.clipboard.writeText(value); };

export function CopyButton({ value, about, look = 'button', size = 'md' }: CopyButtonProps) {
  const [state, copy] = useCopied(() => write(value));
  // The name stays the same. What happened is read from the line beside it.
  const shared = { type: 'button', 'data-size': size, onClick: copy } as const;
  return (
    <span className="ds-copy" data-state={state}>
      {look === 'icon' ? (
        <>
          {state === 'failed' && <span className="ds-copy-failed" aria-hidden="true">{words.failed}</span>}
          <button {...shared} aria-label={`Copy ${about}`} className="ds-icon-button" data-variant="plain" title={state ? undefined : 'Copy'}><Glyph name={state === 'copied' ? 'check' : 'copy'} /></button>
        </>
      ) : (
        <button {...shared} className="ds-button" data-variant="secondary">
          <span className="ds-button-words">
            <span className="ds-copy-word" data-on={!state || undefined}>Copy<span className="ds-hidden"> {about}</span></span>
            <span className="ds-copy-word" data-on={state === 'copied' || undefined} aria-hidden="true"><Glyph name="check" />{words.copied}</span>
            <span className="ds-copy-word" data-on={state === 'failed' || undefined} data-failed aria-hidden="true">{words.failed}</span>
          </span>
        </button>
      )}
      <span className="ds-hidden" role="status">{state ? words[state] : ''}</span>
    </span>
  );
}
