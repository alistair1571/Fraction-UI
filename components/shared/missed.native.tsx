import { Text as NativeText } from 'react-native';
import { useTokens } from './provider.native';

export function Missed({ children, middle }: { children: string; middle?: boolean }) {
  const t = useTokens();
  return <NativeText accessibilityRole="alert" accessibilityLiveRegion="polite" style={[t.text.small, { color: t.color.inkMuted, paddingBottom: t.space.related, ...(middle ? { textAlign: 'center' as const } : {}) }]}>{children}</NativeText>;
}
