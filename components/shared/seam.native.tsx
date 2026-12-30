import { View } from 'react-native';
import { useTokens } from './provider.native';

/** The hairline between two joined buttons, mixed from their fill. In dark the line colour is the same as the fill. */
export function Seam({ strong }: { strong?: boolean }) {
  const t = useTokens();
  return (
    <View style={{ width: t.border.divider, backgroundColor: strong ? t.color.action : t.color.sunken }}>
      <View style={{ flex: 1, opacity: strong ? 0.28 : 0.1, backgroundColor: strong ? t.color.onAction : t.color.ink }} />
    </View>
  );
}
