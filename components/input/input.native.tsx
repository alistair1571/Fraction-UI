import { useContext, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Animated, Pressable, Text as NativeText, TextInput, View, type TextInputProps } from 'react-native';
import { FieldContext } from '../form-field/field-context';
import { IconButton } from '../icon-button/icon-button.native';
import { Glyph } from '../icon/icon.native';
import { Layout, useTokens } from '../shared/provider.native';
import { find, pieces } from '../combobox/find';
import { ease, useFollow } from '../shared/motion.native';
import { Button } from '../button/button.native';
import { useMentions } from '../shared/mentions.native';
import { FindPanel } from '../shared/options.native';
import { Roll } from '../shared/roll.native';
import { Scrub } from './scrub.native';
import { within } from './numbers';
import { codeOf, countries, moved, nameOf } from './countries';
import { Fill } from './fill';
import type { InputProps } from './input.props';

const plain = { autoCapitalize: 'none', autoCorrect: false, spellCheck: false } as const;
const kinds: Record<NonNullable<InputProps['type']>, TextInputProps> = {
  text: {},
  email: { keyboardType: 'email-address', autoComplete: 'email', textContentType: 'emailAddress', ...plain },
  phone: { keyboardType: 'phone-pad', autoComplete: 'tel', textContentType: 'telephoneNumber' },
  // One line of an address, or all of it with lines.
  address: { autoComplete: 'address-line1', textContentType: 'streetAddressLine1', autoCorrect: false, spellCheck: false },
  town: { autoComplete: 'postal-address-locality', textContentType: 'addressCity', autoCorrect: false, spellCheck: false },
  postcode: { autoComplete: 'postal-code', textContentType: 'postalCode', autoCapitalize: 'characters', autoCorrect: false, spellCheck: false },
  url: { keyboardType: 'url', autoComplete: 'url', textContentType: 'URL', ...plain },
  password: { autoComplete: 'current-password', textContentType: 'password', ...plain },
  code: { keyboardType: 'number-pad', autoComplete: 'one-time-code', textContentType: 'oneTimeCode', ...plain },
  number: { keyboardType: 'decimal-pad', autoComplete: 'off' },
  money: { keyboardType: 'decimal-pad', autoComplete: 'off' },
  search: { returnKeyType: 'search', autoComplete: 'off', autoCorrect: false },
};

export function Input(props: InputProps) {
  return props.folds && props.type === 'search' ? <Folding {...props} /> : <Field {...props} />;
}

/** A search that starts as its icon, and opens over the title beside it. Cancel brings the title back. */
function Folding({ folds: _, ...props }: InputProps) {
  const t = useTokens();
  const around = useRef<ComponentRef<typeof View>>(null);
  const [open, setOpen] = useState(props.value !== '');
  const [room, setRoom] = useState<{ left: number; width: number }>();
  if (props.value !== '' && !open) setOpen(true);
  const side = Math.max(t.size.controlLg, t.target);
  const at = useFollow(open && room ? 1 : 0, 'moveFast', { layout: true });
  const measure = () => around.current?.measureInWindow((x) => setRoom({ left: x - t.space.group, width: t.width - 2 * t.space.group }));
  // Filled from the start, it needs its room without being pressed.
  useEffect(() => { if (open && !room) measure(); });
  const close = () => { props.onChange(''); setOpen(false); setRoom(undefined); };
  return (
    <View ref={around} style={{ width: side, height: side, zIndex: 1 }}>
      {open ? (
        <Animated.View style={{ position: 'absolute', top: 0, right: room ? -(room.width - room.left - side) : 0, flexDirection: 'row', alignItems: 'center', backgroundColor: t.color.canvas, width: at.interpolate({ inputRange: [0, 1], outputRange: [side, room?.width ?? side] }) }}>
          <View style={{ flex: 1 }}><Field {...props} opened onBlur={() => { if (props.value === '') close(); props.onBlur?.(); }} /></View>
          <Layout.Provider value={{ row: true, stretch: false }}><Button label="Cancel" variant="quiet" onPress={close} /></Layout.Provider>
        </Animated.View>
      ) : <IconButton icon="search" label={props.label ?? 'Search'} size="lg" disabled={!!props.disabled} onPress={() => { setOpen(true); measure(); }} />}
    </View>
  );
}

function Field({ opened, value, onChange, type = 'text', label, placeholder, prefix, suffix, country, onCountry, lines, mentions, onMentions, onSubmit, onBlur, readOnly, disabled, scrub }: InputProps & { opened?: boolean }) {
  const t = useTokens();
  const field = useContext(FieldContext);
  const ref = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const [shown, setShown] = useState(false);
  const fill = useContext(Fill);
  const [choosing, setChoosing] = useState(false);
  const [query, setQuery] = useState('');
  if (!field && !label) console.error('Input needs a FormField around it, or a label.');

  const { lineHeight, ...body } = t.text.body;
  // Read with the label instead, so each is not a stop of its own.
  const hidden = { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;
  const fixed = [t.text.body, { color: t.color.inkMuted }];
  const width = focused ? t.border.focus : t.border.control;
  const abroad = type === 'phone' && !!country;
  const change = (text: string) => {
    // A number with its own country code, typed or pasted, moves the country.
    const to = abroad && onCountry ? moved(text, country) : undefined;
    if (to && to.country !== country) { ease(t); onCountry?.(to.country); }
    onChange(to ? to.rest : named.typed(text));
  };
  const drags = scrub && prefix && (type === 'number' || type === 'money') && !readOnly && !disabled ? scrub : undefined;
  if (scrub && !prefix) console.error('An Input with scrub needs a prefix. It is what people drag.');
  const named = useMentions({ value, people: lines && !readOnly && !disabled ? mentions : undefined, onChange, onMentions });
  const places = choosing ? find(countries(country!), query.replace('+', '')).map((o) => ({ ...o, on: o.value === country, ...(query ? { marked: pieces(o.label, query) } : {}) })) : [];
  return (
    <>
    {/* Pressing anywhere in the box focuses the field. Screen readers go straight to the field itself. */}
    <Pressable
      accessible={false}
      onPress={() => ref.current?.focus()}
      style={{
        flexDirection: 'row',
        alignItems: lines ? 'flex-start' : 'center',
        gap: t.space.tight,
        minHeight: Math.max(t.size.controlLg, t.target),
        // The border thickens inwards, so nothing moves.
        paddingHorizontal: t.space.group - width,
        paddingVertical: t.border.focus - width,
        borderWidth: width,
        borderRadius: t.radius.control,
        borderColor: focused ? t.color.focus : field?.error ? t.color.negative : readOnly ? 'transparent' : t.color.controlLine,
        backgroundColor: disabled ? t.color.sunken : readOnly ? t.color.tray : t.color.surface,
      }}
    >
      {type === 'search' && <Glyph name="search" color={t.color.inkMuted} />}
      {abroad && (
        <Pressable accessibilityRole="button" accessibilityLabel={`Country, ${nameOf(country)}, +${codeOf(country)}`} accessibilityState={{ expanded: choosing, disabled: !onCountry || !!disabled || !!readOnly }} disabled={!onCountry || disabled || readOnly} hitSlop={{ left: t.space.group }} onPress={() => { setQuery(''); setChoosing(true); }} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', gap: t.space.pair, marginRight: t.space.pair, opacity: pressed ? 0.6 : 1 })}>
          <Roll text={`+${codeOf(country)}`} value={Number(codeOf(country))} style={[body, { color: disabled ? t.color.inkMuted : t.color.ink }]} />
          {onCountry && <Glyph name="expand" size="sm" color={t.color.inkMuted} />}
        </Pressable>
      )}
      {drags ? <Scrub prefix={prefix!} value={value} onChange={onChange} by={drags} press={() => ref.current?.focus()} /> : prefix ? <NativeText {...hidden} style={fixed}>{prefix}</NativeText> : null}
      <TextInput
        ref={ref}
        autoFocus={!!opened && value === ''}
        {...kinds[type]}
        {...(type === 'address' && lines ? { autoComplete: 'street-address', textContentType: 'fullStreetAddress' } : {})}
        {...(fill === 'username' ? { autoComplete: 'username', textContentType: 'username' } : fill === 'new-password' ? { autoComplete: 'new-password', textContentType: 'newPassword' } : {})}
        value={value}
        onChangeText={change}
        placeholder={placeholder}
        placeholderTextColor={t.color.inkMuted}
        selectionColor={t.color.focus}
        cursorColor={t.color.focus}
        editable={!readOnly && !disabled}
        secureTextEntry={type === 'password' && !shown}
        multiline={!!lines}
        {...named.field}
        onSubmitEditing={lines ? undefined : onSubmit}
        onFocus={() => setFocused(true)}
        onBlur={() => { setFocused(false); if (drags && within(value, drags) !== value) onChange(within(value, drags)); onBlur?.(); }}
        selectTextOnFocus={!!drags}
        accessibilityLabel={[field?.label ?? label, prefix, suffix].filter(Boolean).join(', ')}
        accessibilityHint={[field?.error, field?.hint].filter(Boolean).join('. ') || undefined}
        accessibilityState={{ disabled: !!disabled }}
        style={[
          body,
          { flex: 1, color: disabled ? t.color.inkMuted : t.color.ink, paddingHorizontal: 0, paddingVertical: t.space.related },
          ['number', 'money', 'code'].includes(type) && { fontVariant: ['tabular-nums'] },
          // A set line height pushes single-line text off centre on iOS, so only long text gets one.
          lines ? { lineHeight, minHeight: (lineHeight ?? 0) * lines * t.fontScale + 2 * t.space.related, textAlignVertical: 'top' } : null,
        ]}
      />
      {suffix ? <NativeText {...hidden} style={fixed}>{suffix}</NativeText> : null}
      <Layout.Provider value={{ row: true, stretch: false }}>
        {type === 'search' && value !== '' && !readOnly && !disabled && <IconButton icon="close" label="Clear" size="sm" onPress={() => { onChange(''); ref.current?.focus(); }} />}
        {type === 'password' && !disabled && <IconButton icon={shown ? 'hide' : 'show'} label={shown ? 'Hide password' : 'Show password'} size="sm" onPress={() => setShown(!shown)} />}
      </Layout.Provider>
    </Pressable>
    {named.list}
    {abroad && <FindPanel name="Country" visible={choosing} query={query} placeholder="Country or code" items={places} {...(places.length ? {} : { note: `No match for “${query}”` })} onType={setQuery} onPick={(to) => { setChoosing(false); onCountry?.(to); }} onClose={() => setChoosing(false)} />}
    </>
  );
}
