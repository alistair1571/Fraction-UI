'use client';
import { useId, useRef, useState, type RefObject } from 'react';
import { Button } from '../button/button.web';
import { FormField } from '../form-field/form-field.web';
import { Glyph } from '../icon/icon.web';
import { Input } from '../input/input.web';
import { Modal } from '../shared/modal.web';
import { shake } from '../shared/motion.web';
import { Text } from '../text/text.web';
import './dialog.css';
import { isTyped, toType, type DialogProps } from './dialog.props';

/** The panel on its own, for documentation. */
export function DialogPanel({ id, onClose, title, action, detail, cancelLabel = 'Cancel', loading, error, children, typed, enter }: Omit<DialogProps, 'open'> & { id: string; enter?: RefObject<() => void> }) {
  const [text, setText] = useState('');
  const [early, setEarly] = useState(false);
  const field = useRef<HTMLDivElement>(null);
  const waits = typed !== undefined && !isTyped(typed, text);
  // Pressed too early it does not pretend to be broken. It says what is still to be typed.
  const press = () => {
    if (!waits) { action.onPress(); return; }
    setEarly(true);
    shake(field.current!);
    field.current!.querySelector('input')?.focus();
  };
  if (enter) enter.current = press;
  return (
    <div className="ds-dialog">
      <div className="ds-dialog-body">
        <div className="ds-dialog-words">
          <div id={id}><Text kind="heading" level={2}>{title}</Text></div>
          {detail && <div id={`${id}-detail`}><Text kind="small">{detail}</Text></div>}
        </div>
        {typed !== undefined && (
          <div ref={field} className="ds-dialog-typed" data-right={!waits || undefined}>
            <FormField label={toType(typed, action.label)} error={early && waits ? `Type ${typed} first` : undefined}>
              <Input value={text} onChange={(x) => { setText(x); setEarly(false); }} disabled={loading} />
            </FormField>
            {!waits && <span className="ds-dialog-right"><Glyph name="check" /></span>}
          </div>
        )}
        {children && <div className="ds-dialog-field">{children}</div>}
      </div>
      <div className="ds-dialog-foot">
        {error && <p className="ds-dialog-error" role="alert"><Glyph name="error" />{error}</p>}
        <div className="ds-dialog-end">
          <span className="ds-dialog-cancel"><Button label={cancelLabel} variant="secondary" disabled={loading} onPress={onClose} /></span>
          <span className="ds-dialog-action" data-waits={waits || undefined}><Button label={action.label} variant={action.variant ?? 'primary'} loading={loading} onPress={press} /></span>
        </div>
      </div>
    </div>
  );
}

export function Dialog({ open, ...rest }: DialogProps) {
  const id = useId();
  const { onClose, action, detail, loading, children, typed } = rest;
  const enter = useRef(action.onPress);
  // Pressing Enter straight away must never destroy anything.
  const first = children || typed !== undefined ? 'field' : action.variant === 'danger' ? '.ds-dialog-cancel > button' : '.ds-dialog-action > button';
  return (
    <Modal open={open} side="center" name={id} {...(detail ? { about: `${id}-detail` } : {})} {...(loading ? { locked: true } : {})} focus={[first, '.ds-dialog-cancel > button']} onClose={onClose} onEnter={() => enter.current()}>
      <DialogPanel id={id} {...rest} enter={enter} />
    </Modal>
  );
}
