'use client';
import { useContext, useState } from 'react';
import { FieldContext } from '../form-field/field-context';
import '../input/input.css';
import { Suggest } from '../shared/suggest.web';
import { DialField } from './dial-field.web';
import './time-picker.css';
import type { TimePickerProps } from './time-picker.props';
import { length, listOf, parse, show, startAt } from './times';
import { useTypedTime } from './use-typed-time';

export function TimePicker(props: TimePickerProps) {
  return props.dial ? <DialField {...props} /> : <Listed {...props} />;
}

function Listed(props: TimePickerProps) {
  const { value, every = 30, min, max, from, locale = 'en-GB', label, disabled } = props;
  const field = useContext(FieldContext);
  const typed = useTypedTime(props);
  const [open, setOpen] = useState(false);
  if (!field && !label) console.error('TimePicker needs a FormField around it, or a label.');
  const list = open ? listOf(every, min, max, from) : [];
  // The list stays whole while people type, and moves to the nearest time.
  const near = typed.text ? parse(typed.text) : value;
  return (
    <div className="ds-time">
      <Suggest
        field={field}
        label={label}
        text={typed.written}
        query={typed.text}
        onType={typed.type}
        items={list.map((time) => ({ value: time, label: show(time, locale), detail: from ? length(from, time) : undefined, on: time === value }))}
        start={typed.text && !near ? -1 : startAt(list, near, from)}
        onPick={(item) => typed.pick(item.value)}
        open={open}
        onOpen={setOpen}
        onLeave={typed.leave}
        // A time that was typed in full is taken as it is, not moved to one in the list.
        onKey={(e) => (e.key === 'Enter' && open && typed.text && value ? 'close' : undefined)}
        invalid={typed.unusable}
        disabled={disabled}
        bare={every <= 0}
        input={{ inputMode: 'text' }}
        note={open && !list.length && every > 0 ? 'No time is left to choose' : undefined}
      />
    </div>
  );
}
