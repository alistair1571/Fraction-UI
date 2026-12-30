import { useContext, useRef, useState, type ComponentRef } from 'react';
import { Keyboard, Pressable, TextInput, View } from 'react-native';
import { FieldContext } from '../form-field/field-context';
import { IconButton } from '../icon-button/icon-button.native';
import { Month } from '../shared/month.native';
import { Popup } from '../shared/popup.native';
import { Layout, useTokens } from '../shared/provider.native';
import type { DatePickerProps } from './date-picker.props';
import { Reels } from './reels.native';
import { useTypedDate } from './use-typed-date';

export function DatePicker(props: DatePickerProps) {
  const { value, min, max, unavailable, calendar: wanted = true, reels, locale = 'en-GB', label, disabled } = props;
  const t = useTokens();
  // On a wide screen the field is quicker than any reel, so it stands alone.
  const calendar = wanted && (!reels || t.width < t.breakpoints.medium);
  const field = useContext(FieldContext);
  const ref = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const [open, setOpen] = useState(false);
  const typed = useTypedDate(props);
  if (!field && !label) console.error('DatePicker needs a FormField around it, or a label.');
  const name = field?.label ?? label ?? '';
  const { lineHeight: _, ...body } = t.text.body;
  const width = focused || open ? t.border.focus : t.border.control;
  return (
    <>
      <Pressable
        accessible={false}
        onPress={() => ref.current?.focus()}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: t.space.tight,
          minHeight: Math.max(t.size.controlLg, t.target),
          // The border thickens inwards, so nothing moves.
          paddingLeft: t.space.group - width,
          paddingRight: calendar ? t.space.tight - width : t.space.group - width,
          borderWidth: width,
          borderRadius: t.radius.control,
          borderColor: focused || open ? t.color.focus : field?.error || typed.unusable ? t.color.negative : t.color.controlLine,
          backgroundColor: disabled ? t.color.sunken : t.color.surface,
        }}
      >
        <TextInput
          ref={ref}
          value={typed.text}
          onChangeText={typed.type}
          editable={!disabled}
          autoComplete="off"
          autoCorrect={false}
          selectionColor={t.color.focus}
          cursorColor={t.color.focus}
          onFocus={() => setFocused(true)}
          onBlur={() => { setFocused(false); typed.leave(); }}
          accessibilityLabel={name}
          accessibilityHint={[field?.error, field?.hint].filter(Boolean).join('. ') || undefined}
          accessibilityState={{ disabled: !!disabled }}
          style={[body, { flex: 1, color: disabled ? t.color.inkMuted : t.color.ink, fontVariant: ['tabular-nums'], paddingHorizontal: 0, paddingVertical: t.space.related }]}
        />
        {calendar && !disabled && (
          <Layout.Provider value={{ row: true, stretch: false }}>
            <IconButton icon="calendar" label={reels ? 'Open date' : 'Open calendar'} size="sm" onPress={() => { Keyboard.dismiss(); setOpen(true); }} />
          </Layout.Provider>
        )}
      </Pressable>
      <Popup label={name} visible={open} onClose={() => setOpen(false)}>
        {reels ? <Reels value={value} locale={locale} min={min} max={max} onPick={typed.pick} onDone={() => setOpen(false)} /> : <>
        {/* The day is seen to land before the panel goes. */}
        <View style={{ paddingHorizontal: t.space.group, paddingTop: t.space.inset }}><Month value={value} locale={locale} min={min} max={max} unavailable={unavailable} onPick={(day) => { typed.pick(day); if (t.reducedMotion) setOpen(false); else setTimeout(() => setOpen(false), t.motion.effect.ms); }} /></View>
        </>}
      </Popup>
    </>
  );
}
