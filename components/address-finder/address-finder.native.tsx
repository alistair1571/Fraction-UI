import { useContext, useState } from 'react';
import { Pressable, Text as NativeText, View } from 'react-native';
import { Button } from '../button/button.native';
import { FieldContext } from '../form-field/field-context';
import { FormField } from '../form-field/form-field.native';
import { Glyph } from '../icon/icon.native';
import { Input } from '../input/input.native';
import { Box } from '../shared/box.native';
import { Enter, useMoved, useSay } from '../shared/motion.native';
import { FindPanel, Reason, Words } from '../shared/options.native';
import { Layout, useTokens } from '../shared/provider.native';
import type { AddressFinderProps } from './address-finder.props';
import { linesOf, missing, useAddress } from './use-address';

function Trigger({ open, disabled, onPress }: { open: boolean; disabled: boolean | undefined; onPress: () => void }) {
  const t = useTokens();
  const field = useContext(FieldContext);
  const { lineHeight: _, ...body } = t.text.body;
  return (
    <Box lit={open} off={disabled} onPress={onPress}>
      <Glyph name="search" color={t.color.inkMuted} />
      <Pressable accessibilityRole="combobox" accessibilityLabel={field?.label} accessibilityHint={[field?.error, field?.hint].filter(Boolean).join('. ') || undefined} accessibilityState={{ expanded: open, disabled: !!disabled }} disabled={disabled} onPress={onPress} style={{ flex: 1, minHeight: t.size.controlSm, justifyContent: 'center' }}>
        <NativeText numberOfLines={1} style={[body, { color: t.color.inkMuted }]}>Postcode or first line</NativeText>
      </Pressable>
    </Box>
  );
}

export function AddressFinder(props: AddressFinderProps) {
  const { label, hint, error, disabled, value } = props;
  const t = useTokens();
  const it = useAddress(props);
  const [open, setOpen] = useState(false);
  const moved = useMoved(it.way);
  const wrong = error ? missing(it.draft) : undefined;
  const settled = it.enough && !it.busy && it.asked === it.query;
  const none = settled && !it.found.length;
  useSay(!open ? '' : it.inside && !it.busy ? `${it.inside.label}, ${it.found.length} addresses` : none ? 'No match' : settled ? `${it.found.length} ${it.found.length === 1 ? 'match' : 'matches'}` : '');
  const hand = () => { setOpen(false); it.hand(); };
  const part = (key: 'line1' | 'line2' | 'town' | 'postcode', name: string, type: 'address' | 'text' | 'town' | 'postcode') => (
    <FormField label={name} optional={key === 'line2'} {...(wrong === key && error ? { error } : {})}>
      <Input type={type} value={it.draft[key] ?? ''} onChange={(x) => it.part(key, x)} {...(disabled ? { disabled } : {})} />
    </FormField>
  );
  const title = <NativeText style={[t.text.strong, { color: t.color.ink }]}>{label}</NativeText>;
  const ways = { flexDirection: 'row', flexWrap: 'wrap', gap: t.space.related, marginLeft: -t.space.group } as const;
  return (
    <View>
      <Enter key={it.way} still={!moved}>
        <Layout.Provider value={{ row: true, stretch: false }}>
          {it.way === 'find' ? (
            <View style={{ gap: t.space.tight }}>
              <FormField label={label} {...(hint ? { hint } : {})} {...(error ? { error } : {})}><Trigger open={open} disabled={disabled} onPress={() => setOpen(true)} /></FormField>
              <View style={ways}>
                <Button size="sm" variant="quiet" label="Enter it by hand" about={label} {...(disabled ? { disabled } : {})} onPress={hand} />
                {value ? <Button size="sm" variant="quiet" label="Keep the one I had" onPress={it.keep} /> : null}
              </View>
            </View>
          ) : it.way === 'chosen' && value ? (
            <View style={{ gap: t.space.tight }}>
              {title}
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: t.space.group, padding: t.space.group, borderWidth: t.border.control, borderRadius: t.radius.control, borderColor: error ? t.color.negative : t.color.controlLine, backgroundColor: t.color.surface }}>
                <View accessible accessibilityLiveRegion="polite" accessibilityLabel={linesOf(value).join(', ')} style={{ flexShrink: 1 }}>{linesOf(value).map((x, i) => <NativeText key={i} style={[t.text.body, { color: t.color.ink }]}>{x}</NativeText>)}</View>
                <Button size="sm" variant="secondary" label="Change" about={label} {...(disabled ? { disabled } : {})} onPress={it.change} />
              </View>
              {error ? <Reason>{error}</Reason> : null}
            </View>
          ) : it.way === 'hand' ? (
            <View style={{ gap: t.space.group }}>
              <View style={{ gap: t.space.tight }}>{title}{it.down ? <Words>Finding addresses is not working just now. Type it here</Words> : hint ? <Words>{hint}</Words> : null}</View>
              {part('line1', 'Address line 1', 'address')}
              {part('line2', 'Address line 2', 'text')}
              {part('town', 'Town or city', 'town')}
              {part('postcode', 'Postcode', 'postcode')}
              {error && !wrong ? <Reason>{error}</Reason> : null}
              {!disabled && <View style={ways}><Button size="sm" variant="quiet" label="Find it instead" about={label} onPress={it.change} /></View>}
            </View>
          ) : null}
        </Layout.Provider>
      </Enter>
      {/* Always here, so that it can slide away after an address is chosen. */}
      <FindPanel
        name={label}
        visible={open && it.way === 'find'}
        query={it.query ?? ''}
        placeholder="Postcode or first line"
        busy={it.busy}
        items={it.found.map((x) => ({ value: x.id, label: x.label, detail: x.detail, more: x.more }))}
        head={it.inside ? <Pressable accessibilityRole="button" accessibilityLabel={`Back from ${it.inside.label}`} onPress={() => void it.into(null)} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.related, minHeight: t.target, paddingHorizontal: t.space.group }}><Glyph name="previous" size="sm" color={t.color.ink} /><NativeText style={[t.text.strong, { color: t.color.ink }]}>{it.inside.label}</NativeText></Pressable> : null}
        note={none ? <><Words>{it.inside ? 'No match here' : `No match for “${it.query}”`}</Words><Button size="sm" variant="secondary" label="Enter it by hand" onPress={hand} /></> : !it.found.length ? (it.busy ? 'Looking' : it.enough ? undefined : 'Type at least three letters') : undefined}
        onType={it.type}
        onPick={(id) => { const x = it.found.find((f) => f.id === id)!; if (x.more) void it.into(x); else void it.choose(x).then(() => setOpen(false)); }}
        onClose={() => { setOpen(false); it.leave(); }}
      />
    </View>
  );
}
