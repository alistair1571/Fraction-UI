'use client';
import { useContext, useId, useRef, useState, type CSSProperties, type InputHTMLAttributes, type KeyboardEvent } from 'react';
import { FieldContext } from '../form-field/field-context';
import { useMentions } from '../shared/mentions.web';
import { Narrow } from '../shared/narrow.web';
import { Roll } from '../shared/roll.web';
import { IconButton } from '../icon-button/icon-button.web';
import { Glyph } from '../icon/icon.web';
import { Button } from '../button/button.web';
import { useFolds } from './folds.web';
import { Scrub } from './scrub.web';
import { numberOf, stepped, within } from './numbers';
import { codeOf, countries, moved, nameOf } from './countries';
import { Fill } from './fill';
import './input.css';
import type { InputProps } from './input.props';

const plain = { autoCapitalize: 'none', autoCorrect: 'off', spellCheck: false } as const;
const kinds: Record<NonNullable<InputProps['type']>, InputHTMLAttributes<HTMLInputElement>> = {
  text: {},
  email: { type: 'email', autoComplete: 'email', ...plain },
  phone: { type: 'tel', autoComplete: 'tel' },
  // One line of an address, or all of it with lines.
  address: { autoComplete: 'address-line1', autoCorrect: 'off', spellCheck: false },
  town: { autoComplete: 'address-level2', autoCorrect: 'off', spellCheck: false },
  postcode: { autoComplete: 'postal-code', autoCorrect: 'off', autoCapitalize: 'characters', spellCheck: false },
  url: { type: 'url', autoComplete: 'url', ...plain },
  password: { type: 'password', autoComplete: 'current-password', ...plain },
  code: { inputMode: 'numeric', autoComplete: 'one-time-code', ...plain },
  // Never type="number": it drops what people typed and changes on scroll.
  number: { inputMode: 'decimal', autoComplete: 'off' },
  money: { inputMode: 'decimal', autoComplete: 'off' },
  search: { type: 'search', autoComplete: 'off', enterKeyHint: 'search' },
};

export function Input(props: InputProps) {
  return props.folds && props.type === 'search' ? <Folding {...props} /> : <Field {...props} />;
}

/** A search that starts as its icon. fold is that button, which stays where it is as the field opens round it. */
function Folding({ folds: _, ...props }: InputProps) {
  const around = useRef<HTMLDivElement>(null);
  const { open, show, hide, covers } = useFolds(around, props);
  return (
    <div
      ref={around} className="ds-fold-search" data-open={open || undefined} data-covers={covers || undefined}
      onBlur={(e) => { if (props.value === '' && !e.currentTarget.contains(e.relatedTarget)) hide(false); }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return;
        e.preventDefault();
        e.stopPropagation();
        if (props.value !== '') props.onChange(''); else hide(true);
      }}
    >
      <Field {...props} fold={{ open, show }} />
      {covers && <Button label="Cancel" variant="quiet" onPress={() => { props.onChange(''); hide(true); }} />}
    </div>
  );
}

function Field({ value, onChange, type = 'text', label, placeholder, prefix, suffix, country, onCountry, lines, mentions, onMentions, onSubmit, onBlur, readOnly, disabled, scrub, fold }: InputProps & { fold?: { open: boolean; show: () => void } }) {
  const field = useContext(FieldContext);
  const own = useId();
  const ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const fill = useContext(Fill);
  const [shown, setShown] = useState(false);
  const [choosing, setChoosing] = useState(false);
  if (!field && !label) console.error('Input needs a FormField around it, or a label.');

  const abroad = type === 'phone' && !!country;
  const change = (text: string) => {
    // A number with its own country code, typed or pasted, moves the country.
    const to = abroad && onCountry ? moved(text, country) : undefined;
    if (to && to.country !== country) onCountry?.(to.country);
    onChange(to ? to.rest : named.typed(text));
  };
  const named = useMentions({ field: ref, value, people: lines && !readOnly && !disabled ? mentions : undefined, onChange, onMentions });

  const shared = {
    ref,
    id: field?.id ?? own,
    className: 'ds-input-control',
    value,
    placeholder,
    readOnly,
    disabled,
    'aria-label': field ? undefined : label,
    'aria-describedby': [prefix && `${own}-prefix`, suffix && `${own}-suffix`, field?.describedBy].filter(Boolean).join(' ') || undefined,
    'aria-invalid': field?.error ? true : undefined,
    'aria-required': field?.required || undefined,
    onChange: (e: { target: { value: string } }) => change(e.target.value),
  };
  const submit = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' || !onSubmit || e.nativeEvent.isComposing) return;
    e.preventDefault();
    onSubmit();
  };
  const drags = scrub && prefix && (type === 'number' || type === 'money') && !readOnly && !disabled ? scrub : undefined;
  if (scrub && !prefix) console.error('An Input with scrub needs a prefix. It is what people drag.');
  const arrows = (e: KeyboardEvent) => {
    const way = { ArrowUp: 1, ArrowDown: -1 }[e.key];
    if (!drags || !way) return;
    e.preventDefault();
    onChange(stepped(value, way * (e.shiftKey ? 10 : 1), drags));
  };
  const spins = drags ? { role: 'spinbutton', 'aria-valuenow': numberOf(value), 'aria-valuemin': drags.min, 'aria-valuemax': drags.max } as const : {};
  const kind = { ...kinds[type], ...(abroad ? { autoComplete: 'tel-national' } : {}), ...(fill ? { autoComplete: fill } : {}) };
  return (
    <div
      ref={box}
      className="ds-input"
      data-invalid={field?.error ? true : undefined}
      data-readonly={readOnly || undefined}
      data-off={disabled || undefined}
      // Its own clear and show buttons are part of the field, so moving to them is not leaving.
      onBlur={(e) => { if (e.currentTarget.contains(e.relatedTarget)) return; if (drags && within(value, drags) !== value) onChange(within(value, drags)); onBlur?.(); }}
      onClick={(e) => { if (!(e.target as Element).closest('button, [role=dialog]')) ref.current?.focus(); }}
    >
      {fold ? <button className="ds-input-fold" type="button" aria-label={label} title={fold.open ? undefined : label} aria-expanded={fold.open} tabIndex={fold.open ? -1 : 0} disabled={disabled} onClick={fold.show}><Glyph name="search" /></button> : type === 'search' && <Glyph name="search" />}
      {abroad && (
        <button className="ds-input-country" type="button" aria-haspopup="listbox" aria-expanded={choosing} aria-label={`Country, ${nameOf(country)}, +${codeOf(country)}`} disabled={disabled || readOnly || !onCountry} onClick={() => setChoosing(!choosing)}>
          <Roll text={`+${codeOf(country)}`} value={Number(codeOf(country))} />
          {onCountry && <Glyph name="expand" size="sm" />}
        </button>
      )}
      {choosing && <Narrow anchor={box} name="Country" placeholder="Country or code" chosen={country!} items={countries(country!)} onPick={(to) => { setChoosing(false); onCountry?.(to); ref.current?.focus(); }} onClose={(back) => { setChoosing(false); if (back) box.current?.querySelector<HTMLElement>('.ds-input-country')?.focus(); }} />}
      {drags ? <Scrub id={`${own}-prefix`} prefix={prefix!} value={value} onChange={onChange} by={drags} field={ref} /> : prefix && <span className="ds-input-fixed" id={`${own}-prefix`}>{prefix}</span>}
      {lines
        ? mentions
          ? <span className="ds-mention-field">{named.back}<textarea {...shared} {...named.field} rows={lines} style={{ '--ds-lines': lines } as CSSProperties} onKeyDown={named.keys} /></span>
          : <textarea {...shared} autoComplete={type === 'address' ? 'street-address' : undefined} rows={lines} style={{ '--ds-lines': lines } as CSSProperties} />
        : <input {...kind} {...shared} {...spins} {...(fold && !fold.open ? { inert: true } : {})} type={type === 'password' && shown ? 'text' : kind.type ?? 'text'} data-numeric={['number', 'money', 'code'].includes(type) || undefined} onKeyDown={(e) => { arrows(e); submit(e); }} />}
      {suffix && <span className="ds-input-fixed" id={`${own}-suffix`}>{suffix}</span>}
      {type === 'search' && value !== '' && !readOnly && !disabled && <IconButton icon="close" label="Clear" size="sm" onPress={() => { onChange(''); ref.current?.focus(); }} />}
      {type === 'password' && !disabled && <IconButton icon={shown ? 'hide' : 'show'} label={shown ? 'Hide password' : 'Show password'} size="sm" onPress={() => setShown(!shown)} />}
      {named.list}
    </div>
  );
}
