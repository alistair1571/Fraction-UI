import { useEffect, useState } from 'react';
import { ScrollView, Text as NativeText, View } from 'react-native';
import { Button } from '../button/button.native';
import { Glyph } from '../icon/icon.native';
import { Input } from '../input/input.native';
import { Enter, Press } from '../shared/motion.native';
import { Reason } from '../shared/options.native';
import { Popup } from '../shared/popup.native';
import { Layout, useTokens } from '../shared/provider.native';
import { Text } from '../text/text.native';
import type { FilterToolbarProps, FilterValue } from './filter-toolbar.props';
import { standing } from './rules';

/** Sets of filters under a name, and what to do when one has been changed. */
export function Views(props: FilterToolbarProps & { change: (next: FilterValue) => void }) {
  const { value, views = [], onView, onKeep, change } = props;
  const t = useTokens();
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const { open, start, first, changed } = standing(props);
  useEffect(() => { if (!changed) { setNaming(false); setError(''); } }, [changed]);
  const save = async (as: { id: string } | { label: string }) => {
    setError('');
    const done = await onKeep!(value, as).catch(() => 'It could not be kept. Try again');
    if (done === true) { setNaming(false); setName(''); return true; }
    setError(done);
    return false;
  };
  const alone = first || !open;
  return (
    <View style={{ gap: t.space.related }}>
      {views.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel="Views" contentContainerStyle={{ gap: t.space.pair }}>
          {views.map((v) => {
            const on = v === open;
            return (
              <Press key={v.id} accessibilityRole="button" accessibilityLabel={[v.label, v.shared && 'shared', on && changed && 'changed'].filter(Boolean).join(', ')} accessibilityState={{ selected: on }} onPress={() => { if (on && !changed) return; onView?.(v.id); change(v.value); }} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.tight, minHeight: t.target, paddingHorizontal: t.space.group, borderRadius: t.radius.button, backgroundColor: on ? t.color.sunken : 'transparent' }}>
                {v.shared ? <Glyph name="user" size="sm" color={t.color.inkMuted} /> : null}
                <NativeText style={[t.text.button, { color: on ? t.color.ink : t.color.inkMuted }]}>{v.label}</NativeText>
                {on && changed ? <Enter as="pop"><View style={{ width: 6, height: 6, borderRadius: t.space.tight, backgroundColor: t.color.action }} /></Enter> : null}
              </Press>
            );
          })}
        </ScrollView>
      ) : null}
      {changed && (onKeep || views.length) ? (
        <Enter>
          <Layout.Provider value={{ row: true, stretch: false }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.space.related }}>
              {onKeep && !alone ? <Button label={open!.shared ? 'Keep for everyone' : 'Keep'} size="sm" variant="secondary" doneLabel="Kept" onPress={() => save({ id: open!.id })} /> : null}
              {onKeep ? <Button label={alone ? 'Keep as a view' : 'Keep as a new view'} size="sm" variant={alone ? 'secondary' : 'quiet'} onPress={() => { setError(''); setNaming(true); }} /> : null}
              {views.length ? <Button label="Put back" size="sm" variant="quiet" onPress={() => change(start)} /> : null}
            </View>
          </Layout.Provider>
        </Enter>
      ) : null}
      {error && !naming ? <Reason>{error}</Reason> : null}
      <Popup label="Name this view" visible={naming} onClose={() => setNaming(false)}>
        <View style={{ gap: t.space.group, padding: t.space.group }}>
          <Text kind="heading" level={2}>Name this view</Text>
          <Input label="Name of the view" placeholder="To chase today" value={name} onChange={setName} />
          {error ? <Reason>{error}</Reason> : null}
          <Button label="Keep" size="lg" fullWidth disabled={!name.trim()} onPress={() => save({ label: name.trim() })} />
        </View>
      </Popup>
    </View>
  );
}
