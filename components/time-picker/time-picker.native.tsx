import { useContext, useRef, useState, type ComponentRef } from 'react';
import { Keyboard, Text as NativeText, TextInput, View } from 'react-native';
import { FieldContext } from '../form-field/field-context';
import { IconButton } from '../icon-button/icon-button.native';
import { Box, Typed } from '../shared/box.native';
import { Note, Options } from '../shared/options.native';
import { Popup } from '../shared/popup.native';
import { useTokens } from '../shared/provider.native';
import type { TimePickerProps } from './time-picker.props';
import { Dial } from './dial.native';
import { length, listOf, show, startAt } from './times';
import { useTypedTime } from './use-typed-time';

export function TimePicker(props: TimePickerProps) {
  const { value, every = 30, min, max, from, locale = 'en-GB', label, disabled } = props;
  const t = useTokens();
  const field = useContext(FieldContext);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const typed = useTypedTime(props);
  const [focused, setFocused] = useState(false);
  const [open, setOpen] = useState(false);
  if (!field && !label) console.error('TimePicker needs a FormField around it, or a label.');
  const name = field?.label ?? label ?? '';
  const list = open ? listOf(every, min, max, from) : [];
  return (
    <>
      <Box lit={focused || open} wrong={typed.unusable} off={disabled} onPress={() => input.current?.focus()}>
        <Typed inputRef={input} label={name} off={disabled} value={typed.text ?? typed.written} onChangeText={typed.type} keyboardType="numbers-and-punctuation" returnKeyType="done" selectTextOnFocus onFocus={() => setFocused(true)} onBlur={() => { setFocused(false); typed.leave(); }} style={{ fontVariant: ['tabular-nums'], minWidth: t.target }} />
        {(every > 0 || props.dial) && !disabled && <IconButton icon="expand" label={props.dial ? 'Open clock' : 'Open times'} size="sm" onPress={() => { Keyboard.dismiss(); setOpen(true); }} />}
      </Box>
      <Popup label={name} visible={open} onClose={() => setOpen(false)}>
        {props.dial ? <Dial value={value} onPick={typed.pick} onDone={() => setOpen(false)} locale={locale} min={[min, from].filter((x) => x !== undefined).sort().at(-1)} max={max} {...(props.every ? { every } : {})} /> : <>
        <View style={{ padding: t.space.group, paddingBottom: t.space.related }}><NativeText accessibilityRole="header" style={[t.text.strong, { color: t.color.ink }]}>{name}</NativeText></View>
        <View style={{ flexShrink: 1, maxHeight: t.size.row * 7 }}>
          <Options items={list.map((time) => ({ value: time, label: show(time, locale), detail: from ? length(from, time) : undefined, on: time === value }))} start={Math.max(0, startAt(list, value, from))} onPick={(time) => { setOpen(false); typed.pick(time); }} />
        </View>
        {!list.length && <Note>No time is left to choose</Note>}
        </>}
      </Popup>
    </>
  );
}
