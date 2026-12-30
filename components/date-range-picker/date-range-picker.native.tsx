import { useContext, useRef, useState, type ComponentRef } from 'react';
import { Keyboard, Pressable, ScrollView, Text as NativeText, TextInput, View } from 'react-native';
import { Button } from '../button/button.native';
import { brief, full } from '../date-picker/dates';
import { useTypedDate } from '../date-picker/use-typed-date';
import { FieldContext } from '../form-field/field-context';
import { IconButton } from '../icon-button/icon-button.native';
import { Box, Typed } from '../shared/box.native';
import { Month } from '../shared/month.native';
import { Press, useSay } from '../shared/motion.native';
import { Popup } from '../shared/popup.native';
import { useTokens } from '../shared/provider.native';
import type { DateRangePickerProps } from './date-range-picker.props';
import { partOf, pressed, reach, said, tidy } from './range';

export function DateRangePicker({ value, onChange, names = ['Start', 'End'], min, max, unavailable, picks, locale = 'en-GB', label, disabled }: DateRangePickerProps) {
  const t = useTokens();
  const field = useContext(FieldContext);
  const first = useRef<ComponentRef<typeof TextInput>>(null);
  const [open, setOpen] = useState(false);
  const [half, setHalf] = useState<0 | 1>(0);
  const [at, setAt] = useState<0 | 1>();
  useSay(open ? said(value, locale) : '');
  if (!field && !label) console.error('DateRangePicker needs a FormField around it, or a label.');
  const limits = { locale, ...(min ? { min } : {}), ...(max ? { max } : {}), ...(unavailable ? { unavailable } : {}) };
  const start = useTypedDate({ ...limits, value: value.start, onChange: (day) => onChange({ ...value, start: day }) });
  const end = useTypedDate({ ...limits, value: value.end, onChange: (day) => onChange({ ...value, end: day }) });
  const name = field?.label ?? label ?? '';
  const pick = (day: string) => { const next = pressed(day, value, half); setHalf(next.half); onChange(tidy(next.value, min, max, unavailable)); };
  // Put right only once people have finished typing, so nothing jumps under their hands.
  const leave = (which: 0 | 1) => {
    (which ? end : start).leave();
    const next = tidy(which === 0 && value.start && value.end && value.start > value.end ? { start: value.start, end: null } : value, min, max, unavailable);
    if (next.start !== value.start || next.end !== value.end) onChange(next);
  };
  // Two long months do not fit on a phone. The half being typed in is left alone.
  const small = t.width < t.breakpoints.medium;
  const last = half === 1 && value.start && !value.end ? reach(value.start, max, unavailable) : max;
  const halves = [{ typed: start, name: names[0], day: value.start }, { typed: end, name: names[1], day: value.end }] as const;
  return (
    <>
      <Box lit={at !== undefined || open} wrong={start.unusable || end.unusable} off={disabled} onPress={() => first.current?.focus()}>
        {halves.map((h, i) => [
          i ? <NativeText key="to" accessible={false} style={[t.text.body, { color: t.color.inkMuted }]}>–</NativeText> : null,
          <Typed key={i} {...(i ? {} : { inputRef: first })} label={`${name}, ${h.name}`} off={disabled} placeholder={h.name} value={small && h.day && at !== i ? brief(h.day, locale) : h.typed.text} onChangeText={h.typed.type} onFocus={() => { setHalf(i as 0 | 1); setAt(i as 0 | 1); }} onBlur={() => { setAt(undefined); leave(i as 0 | 1); }} style={{ fontVariant: ['tabular-nums'] }} />,
        ])}
        {!disabled && <IconButton icon="calendar" label="Open calendar" size="sm" onPress={() => { Keyboard.dismiss(); setHalf(value.start && !value.end ? 1 : 0); setOpen(true); }} />}
      </Box>
      <Popup label={name} visible={open} onClose={() => setOpen(false)}>
        <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} contentContainerStyle={{ gap: t.space.group, padding: t.space.group, paddingBottom: t.space.related }}>
          {/* Which of the two the next day will go in. */}
          <View style={{ flexDirection: 'row', gap: t.space.related }}>
            {halves.map((h, i) => (
              <Pressable key={i} accessibilityRole="button" accessibilityLabel={`${h.name}, ${h.day ? full(h.day, locale) : 'not chosen'}`} accessibilityState={{ selected: half === i }} onPress={() => setHalf(i as 0 | 1)} style={{ flex: 1, gap: t.space.pair, paddingVertical: t.space.related, paddingHorizontal: t.space.group, borderRadius: t.radius.control, backgroundColor: half === i ? t.color.sunken : 'transparent' }}>
                <NativeText style={[t.text.micro, { color: t.color.inkMuted }]}>{h.name}</NativeText>
                <NativeText numberOfLines={1} style={[t.text.strong, { color: h.day ? t.color.ink : t.color.inkMuted, fontVariant: ['tabular-nums'] }]}>{h.day ? h.typed.text : 'Choose a day'}</NativeText>
              </Pressable>
            ))}
          </View>
          {picks && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: t.space.related }}>
              {picks.map((p) => {
                const on = p.start === value.start && p.end === value.end;
                return <Press key={p.label} accessibilityRole="button" accessibilityLabel={p.label} accessibilityState={{ selected: on }} onPress={() => { setHalf(0); onChange({ start: p.start, end: p.end }); }} style={{ minHeight: t.target, justifyContent: 'center', paddingHorizontal: t.space.group, borderRadius: t.radius.button, backgroundColor: on ? t.color.action : t.color.sunken }}><NativeText style={[t.text.button, { color: on ? t.color.onAction : t.color.ink }]}>{p.label}</NativeText></Press>;
              })}
            </ScrollView>
          )}
          <Month steady value={value.start} {...(value.end ? { end: value.end } : {})} locale={locale} min={min} max={last} unavailable={unavailable} show={value.start} part={(day) => partOf(day, value)} onPick={pick} />
          <Button label="Done" size="lg" fullWidth onPress={() => setOpen(false)} />
        </ScrollView>
      </Popup>
    </>
  );
}
