import { View } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { Enter, useMoved } from '../shared/motion.native';
import { useTokens } from '../shared/provider.native';

/** Only the look of a Checkbox. What holds it says the rest. */
export function Tick({ on, mixed = false }: { on: boolean; mixed?: boolean }) {
  const t = useTokens();
  const box = (t.size.iconMd * 9) / 8 * t.fontScale;
  const full = on || mixed;
  const moved = useMoved(`${on}${mixed}`);
  return (
    <View style={{ width: box, height: box, alignItems: 'center', justifyContent: 'center', borderWidth: t.border.control, borderRadius: t.radius.tag, borderColor: full ? t.color.action : t.color.controlLine, backgroundColor: full ? t.color.action : t.color.surface }}>
      {full ? <Enter key={mixed ? 'mixed' : 'on'} as="pop" still={!moved}>{mixed ? <View style={{ width: box / 2, height: t.border.focus, backgroundColor: t.color.onAction }} /> : <Glyph name="check" size="sm" color={t.color.onAction} />}</Enter> : null}
    </View>
  );
}
