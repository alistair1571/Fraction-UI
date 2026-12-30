'use client';
import { useContext, useEffect, useId, useRef, useState } from 'react';
import { Button } from '../button/button.web';
import { FieldContext } from '../form-field/field-context';
import { FormField } from '../form-field/form-field.web';
import { Glyph } from '../icon/icon.web';
import { Input } from '../input/input.web';
import { useGrow } from '../shared/motion.web';
import { Say, Suggest } from '../shared/suggest.web';
import './address-finder.css';
import type { AddressFinderProps } from './address-finder.props';
import { linesOf, missing, useAddress } from './use-address';

type It = ReturnType<typeof useAddress>;

function Find({ it, disabled, open, onOpen }: { it: It; disabled: boolean | undefined; open: boolean; onOpen: (open: boolean) => void }) {
  const field = useContext(FieldContext);
  const list = it.found.map((x) => ({ value: x.id, label: x.label, detail: x.detail, more: x.more }));
  const settled = it.enough && !it.busy && it.asked === it.query;
  const none = settled && !list.length;
  return (
    <>
      <Suggest
        field={field}
        label={undefined}
        text=""
        query={it.query ?? ''}
        onType={it.type}
        items={list}
        start={list.length ? 0 : -1}
        onPick={(item) => { const x = it.found.find((f) => f.id === item.value)!; if (x.more) { void it.into(x); return 'stay'; } void it.choose(x); return undefined; }}
        open={open && (it.enough || !!it.inside)}
        onOpen={onOpen}
        onLeave={it.leave}
        busy={it.busy}
        quiet
        placeholder="Postcode or first line"
        disabled={disabled}
        icon={<Glyph name="search" />}
        input={{ autoComplete: 'off' }}
        head={it.inside && <button className="ds-address-back" type="button" onClick={() => void it.into(null)}><Glyph name="previous" size="sm" />{it.inside.label}</button>}
        note={none ? <><span>{it.inside ? 'No match here' : `No match for “${it.query}”`}</span><Button size="sm" variant="secondary" label="Enter it by hand" onPress={it.hand} /></> : !list.length ? 'Looking' : undefined}
      />
      <Say words={it.inside && !it.busy ? `${it.inside.label}, ${it.found.length} addresses` : none ? 'No match' : settled ? `${list.length} ${list.length === 1 ? 'match' : 'matches'}` : ''} />
    </>
  );
}

export function AddressFinder(props: AddressFinderProps) {
  const { label, hint, error, disabled, value } = props;
  const id = useId();
  const it = useAddress(props);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const was = useRef(it.way);
  useGrow(box);
  // Focus goes with the step, because the thing that had it is gone.
  useEffect(() => {
    if (was.current === it.way) return;
    was.current = it.way;
    box.current?.querySelector<HTMLElement>(it.way === 'chosen' ? '.ds-button' : 'input')?.focus();
  }, [it.way]);
  const wrong = error ? missing(it.draft) : undefined;
  const part = (key: 'line1' | 'line2' | 'town' | 'postcode', name: string, type: 'address' | 'text' | 'town' | 'postcode') => (
    <FormField label={name} optional={key === 'line2'} {...(wrong === key && error ? { error } : {})}>
      <Input type={type} value={it.draft[key] ?? ''} onChange={(x) => it.part(key, x)} {...(disabled ? { disabled } : {})} />
    </FormField>
  );
  return (
    <div ref={box} className="ds-address">
      {it.way === 'find' && (
        <div className="ds-address-step">
          <FormField label={label} {...(hint ? { hint } : {})} {...(error ? { error } : {})}><Find it={it} disabled={disabled} open={open} onOpen={setOpen} /></FormField>
          <div className="ds-address-ways">
            <Button size="sm" variant="quiet" label="Enter it by hand" about={label} disabled={disabled} onPress={it.hand} />
            {value && <Button size="sm" variant="quiet" label="Keep the one I had" onPress={it.keep} />}
          </div>
        </div>
      )}
      {it.way === 'chosen' && value && (
        <div className="ds-address-step" role="group" aria-labelledby={`${id}-label`}>
          <span className="ds-address-label" id={`${id}-label`}>{label}</span>
          <div className="ds-address-card" data-invalid={error ? true : undefined}>
            <address className="ds-address-lines" aria-live="polite" aria-label={linesOf(value).join(', ')}>{linesOf(value).map((x, i) => <span key={i}>{x}</span>)}</address>
            <Button size="sm" variant="secondary" label="Change" about={label} disabled={disabled} onPress={it.change} />
          </div>
          {error && <p className="ds-address-error" role="alert"><Glyph name="error" size="sm" />{error}</p>}
        </div>
      )}
      {it.way === 'hand' && (
        <fieldset className="ds-address-step ds-address-hand">
          <legend className="ds-address-label">{label}</legend>
          {it.down ? <p className="ds-address-note" role="status">Finding addresses is not working just now. Type it here</p> : hint && <p className="ds-address-note">{hint}</p>}
          {part('line1', 'Address line 1', 'address')}
          {part('line2', 'Address line 2', 'text')}
          <div className="ds-address-two">{part('town', 'Town or city', 'town')}{part('postcode', 'Postcode', 'postcode')}</div>
          {error && !wrong && <p className="ds-address-error" role="alert"><Glyph name="error" size="sm" />{error}</p>}
          {!disabled && <div className="ds-address-ways"><Button size="sm" variant="quiet" label="Find it instead" about={label} onPress={it.change} /></div>}
        </fieldset>
      )}
    </div>
  );
}
