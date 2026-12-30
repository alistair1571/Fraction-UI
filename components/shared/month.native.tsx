import { useState } from 'react';
import { Animated, Pressable, Text as NativeText, View } from 'react-native';
import { addMonths, allowed, full, monthName, today, weekdays, weeksOf } from '../date-picker/dates';
import { IconButton } from '../icon-button/icon-button.native';
import { Enter, Beside, useFollow, useMoved } from './motion.native';
import { Layout, useTokens } from './provider.native';

export interface MonthProps {
  value: string | null; end?: string | null; locale: string; min?: string | undefined; max?: string | undefined; unavailable?: ((day: string) => boolean) | undefined;
  onPick: (day: string) => void; steady?: boolean; busy?: boolean | undefined; note?: ((day: string) => string | undefined) | undefined; onMonth?: ((month: string) => void) | undefined;
  part?: (day: string) => string; show?: string | null;
}

export function Month({ value, end, locale, min, max, unavailable, steady, busy, note, onPick, onMonth, part, show }: MonthProps) {
  const t = useTokens();
  const now = today();
  const hold = (day: string) => (min && day < min ? min : max && day > max ? max : day);
  const [shown, setShown] = useState(() => hold(show ?? value ?? now).slice(0, 7));
  const [way, setWay] = useState<-1 | 0 | 1>(0);
  const [asked, setAsked] = useState(show);
  const pulse = useFollow(busy ? 0.5 : 1, 'effect');
  const moved = useMoved(value);
  const go = (month: string) => { setWay(month > shown ? 1 : -1); setShown(month); };
  if (show !== asked) { setAsked(show); const month = show?.slice(0, 7); if (month && month !== shown) go(month); }
  const turn = (n: 1 | -1) => { const month = addMonths(`${shown}-01`, n).slice(0, 7); go(month); onMonth?.(month); };
  const weeks = weeksOf(`${shown}-01`, locale);
  while (steady && weeks.length < 6) weeks.push(Array(7).fill(null));
  const tall = note ? t.target + t.space.group : t.target;
  const cell = { flex: 1, minHeight: tall, alignItems: 'center', justifyContent: 'center' } as const;
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: t.space.group }}>
        <NativeText accessibilityRole="header" accessibilityLiveRegion="polite" style={[t.text.strong, { flex: 1, color: t.color.ink }]}>{monthName(`${shown}-01`, locale)}</NativeText>
        <Layout.Provider value={{ row: true, stretch: false }}>
          <IconButton icon="previous" label="Previous month" disabled={!!min && shown <= min.slice(0, 7)} onPress={() => turn(-1)} />
          <IconButton icon="forward" label="Next month" disabled={!!max && shown >= max.slice(0, 7)} onPress={() => turn(1)} />
        </Layout.Provider>
      </View>
      {/* Every day is read with its weekday, so the row of letters is only for the eye. */}
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: 'row' }}>
        {weekdays(locale).map((d) => <View key={d.long} style={{ ...cell, minHeight: t.size.controlSm }}><NativeText style={[t.text.micro, { color: t.color.inkMuted }]}>{d.short}</NativeText></View>)}
      </View>
      {/* The next month comes from where it is in time. */}
      <Beside id={shown} way={way}>
        <Animated.View style={{ opacity: pulse }}>
          {weeks.map((week, i) => (
            <View key={i} style={{ flexDirection: 'row' }}>
              {week.map((day, j) => {
                if (!day) return <View key={j} style={cell} />;
                const ok = !busy && allowed(day, min, max, unavailable);
                const on = day === value || (!!end && day === end);
                const inside = !!value && !!end && end > value && day >= value && day <= end;
                const words = ok || busy ? note?.(day) : undefined;
                const color = on ? t.color.onAction : ok ? t.color.ink : t.color.inkMuted;
                return (
                  <Pressable
                    key={j}
                    accessibilityRole="button"
                    accessibilityLabel={[full(day, locale), day === now && 'today', words, part?.(day), !ok && !busy && 'unavailable'].filter(Boolean).join(', ')}
                    accessibilityState={{ selected: on, disabled: !ok, busy: !!busy }}
                    disabled={!ok}
                    onPress={() => onPick(day)}
                    style={({ pressed }) => [cell, pressed && !on && { borderRadius: t.radius.button, backgroundColor: t.color.sunken }]}
                  >
                    {inside && <View style={{ position: 'absolute', top: t.space.pair, bottom: t.space.pair, left: day === value ? '50%' : 0, right: day === end ? '50%' : 0, backgroundColor: t.color.sunken, ...(j === 0 ? { borderTopLeftRadius: t.radius.button, borderBottomLeftRadius: t.radius.button } : {}), ...(j === 6 ? { borderTopRightRadius: t.radius.button, borderBottomRightRadius: t.radius.button } : {}) }} />}
                    {on && <Enter as="pop" still={!moved} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}><View style={{ flex: 1, borderRadius: t.radius.button, backgroundColor: t.color.action }} /></Enter>}
                    <NativeText style={[t.text.button, { color, fontVariant: ['tabular-nums'], textDecorationLine: ok || busy ? 'none' : 'line-through' }]}>{Number(day.slice(8))}</NativeText>
                    {note ? <NativeText numberOfLines={1} style={[t.text.micro, { color: on ? t.color.onAction : t.color.inkMuted }]}>{words ?? ' '}</NativeText> : null}
                    {day === now && <View style={{ position: 'absolute', bottom: t.space.tight, width: 2 * t.border.focus, height: 2 * t.border.focus, borderRadius: t.border.focus, backgroundColor: color }} />}
                  </Pressable>
                );
              })}
            </View>
          ))}
        </Animated.View>
      </Beside>
    </View>
  );
}
