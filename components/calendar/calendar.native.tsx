import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '../button/button.native';
import { full, monthName, today } from '../date-picker/dates';
import { Month } from '../shared/month.native';
import { Enter, ease } from '../shared/motion.native';
import { Words } from '../shared/options.native';
import { Layout, useTokens } from '../shared/provider.native';
import type { CalendarProps } from './calendar.props';
import { anyFree } from './free';

export function Calendar({ label, value, onChange, min, max, unavailable, note, onMonth, busy, nextFree, locale = 'en-GB' }: CalendarProps) {
  const t = useTokens();
  const [month, setMonth] = useState((value ?? (min && min > today() ? min : today())).slice(0, 7));
  const [show, setShow] = useState<string | null>(null);
  const none = !busy && !anyFree(month, min, max, unavailable);
  const go = (m: string) => { ease(t); setMonth(m); onMonth?.(m); };
  return (
    <View accessibilityLabel={label} style={{ width: '100%', maxWidth: t.target * 9 }}>
      <Month steady value={value} locale={locale} min={min} max={max} unavailable={unavailable} note={note} busy={busy} show={show} onMonth={(m) => { setShow(null); go(m); }} onPick={onChange} />
      <View accessibilityLiveRegion="polite">
        {none && (
          <Enter>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: t.space.related, paddingTop: t.space.group }}>
              <Layout.Provider value={{ row: true, stretch: false }}>
                <Words>{`No free days in ${monthName(`${month}-01`, locale)}`}</Words>
                {nextFree ? <Button size="sm" variant="secondary" label={`Next free: ${full(nextFree, locale).replace(/ \d{4}$/, '')}`} onPress={() => { setShow(nextFree); go(nextFree.slice(0, 7)); }} /> : null}
              </Layout.Provider>
            </View>
          </Enter>
        )}
      </View>
    </View>
  );
}
