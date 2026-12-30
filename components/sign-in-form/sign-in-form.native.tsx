import { useEffect, useRef, type ComponentRef } from 'react';
import { Animated, Text as NativeText, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Alert } from '../alert/alert.native';
import { Button } from '../button/button.native';
import { FormField } from '../form-field/form-field.native';
import { Glyph } from '../icon/icon.native';
import { Fill } from '../input/fill';
import { Input } from '../input/input.native';
import { Link } from '../link/link.native';
import { PasswordStrength } from '../password-strength/password-strength.native';
import { Enter, Press, Slide, useFollow, useMoved, useShake } from '../shared/motion.native';
import { Reason, Words } from '../shared/options.native';
import { Layout, useTokens } from '../shared/provider.native';
import { Text } from '../text/text.native';
import { logos } from './logos';
import type { SignInFormProps } from './sign-in-form.props';
import { digits, useSignIn, words } from './use-sign-in';

/** Six boxes drawn over one field, so a pasted code, one offered from a message and a screen reader all see a single answer. */
function CodeBoxes({ value, onChange, wrong, misses, done, busy }: { value: string; onChange: (value: string) => void; wrong: boolean; misses: number; done: boolean; busy: boolean }) {
  const t = useTokens();
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  const [x, shake] = useShake();
  const seen = useRef(misses);
  const dim = useFollow(busy ? 0.5 : 1, 'effect');
  useEffect(() => { if (misses !== seen.current) { seen.current = misses; shake(); field.current?.focus(); } });
  const at = Math.min(value.length, digits - 1);
  return (
    <Animated.View style={{ opacity: dim, transform: [{ translateX: x }] }}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: 'row', gap: t.space.related }}>
        {Array.from({ length: digits }, (_, i) => {
          const here = i === at && !done && !busy;
          return (
            <View key={i} style={{ flex: 1, height: t.size.row, alignItems: 'center', justifyContent: 'center', borderWidth: here ? t.border.focus : t.border.control, borderRadius: t.radius.control, borderColor: done ? t.color.positive : here ? t.color.focus : wrong ? t.color.negative : t.color.controlLine, backgroundColor: t.color.surface }}>
              {value[i] ? <Enter key={value[i]} as="pop"><NativeText style={[t.text.heading, { color: t.color.ink, fontVariant: ['tabular-nums'] }]}>{value[i]}</NativeText></Enter> : null}
            </View>
          );
        })}
      </View>
      {/* Unseen, but on top, so a press anywhere on the boxes reaches it. */}
      <TextInput ref={field} autoFocus caretHidden value={value} onChangeText={onChange} editable={!busy && !done} keyboardType="number-pad" autoComplete="one-time-code" textContentType="oneTimeCode" accessibilityLabel={`Code, ${digits} digits`} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, color: 'transparent', backgroundColor: 'transparent' }} />
    </Animated.View>
  );
}

export function SignInForm(props: SignInFormProps) {
  const { title, mode = 'in', onPassword, forgotHref, accounts, terms, other } = props;
  const t = useTokens();
  const it = useSignIn(props);
  const moved = useMoved(it.step);
  const gap = { gap: t.space.block } as const;
  return (
    <View style={{ width: '100%', maxWidth: t.size.iconLg * 15 }}>
      <Layout.Provider value={{ row: false, stretch: true }}>
        {it.step === 'email' ? (
          <Slide key="email" from={moved ? -1 : 0}>
            <View style={gap}>
              <Text kind="title" level={1}>{title}</Text>
              {accounts?.length ? (
                <View style={{ gap: t.space.related }}>
                  {accounts.map((a) => (
                    <Press key={a.name} accessibilityRole="button" accessibilityLabel={`Continue with ${a.name}`} onPress={a.onPress} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: t.space.related, minHeight: t.target, borderWidth: t.border.control, borderColor: t.color.controlLine, borderRadius: t.radius.buttonLg, backgroundColor: t.color.surface }}>
                      <Svg width={t.size.iconMd * t.fontScale} height={t.size.iconMd * t.fontScale} viewBox="0 0 24 24">{logos[a.name].map((p) => <Path key={p.d} d={p.d} fill={p.fill ?? t.color.ink} />)}</Svg>
                      <NativeText style={[t.text.button, { color: t.color.ink }]}>Continue with {a.name}</NativeText>
                    </Press>
                  ))}
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.group, paddingTop: t.space.group }}>
                    <View style={{ flex: 1, height: t.border.divider, backgroundColor: t.color.line }} /><Words>or</Words><View style={{ flex: 1, height: t.border.divider, backgroundColor: t.color.line }} />
                  </View>
                </View>
              ) : null}
              {it.refused ? <Alert tone="negative" title={it.refused} /> : null}
              <FormField label="Email address" {...(it.wrong.email ? { error: it.wrong.email } : {})}>
                <Fill.Provider value={onPassword ? 'username' : undefined}><Input type="email" value={it.email} onChange={it.setEmail} {...(onPassword ? {} : { onSubmit: () => void it.first() })} /></Fill.Provider>
              </FormField>
              {onPassword && (
                <View style={{ gap: t.space.tight }}>
                  <FormField label="Password" {...(it.wrong.password ? { error: it.wrong.password } : {})}>
                    <Fill.Provider value={mode === 'up' ? 'new-password' : undefined}><Input type="password" value={it.password} onChange={it.setPassword} onSubmit={() => void it.first()} /></Fill.Provider>
                  </FormField>
                  {mode === 'up' && <PasswordStrength value={it.password} />}
                  {mode === 'in' && forgotHref ? <Text kind="caption"><Link href={forgotHref}>Forgotten your password?</Link></Text> : null}
                </View>
              )}
              <Button size="lg" fullWidth label={onPassword ? words(mode) : 'Continue'} loading={it.busy} onPress={() => void it.first()} />
              {mode === 'up' && terms ? <Text kind="caption" tone="muted">{terms}</Text> : null}
              {other ? <Text kind="small" tone="muted">{other.label} <Link href={other.href}>{other.link}</Link></Text> : null}
            </View>
          </Slide>
        ) : (
          <Slide key="code" from={1}>
            <View style={gap}>
              <Text kind="title" level={1}>Enter your code</Text>
              <NativeText accessibilityLiveRegion="polite" style={[t.text.body, { color: t.color.inkMuted }]}>If {it.to} can be used here, a six-digit code is on its way to it. <NativeText accessibilityRole="button" onPress={it.change} style={{ color: t.color.ink, textDecorationLine: 'underline' }}>Change</NativeText></NativeText>
              <View style={{ gap: t.space.related }}>
                <CodeBoxes value={it.code} onChange={it.setCode} misses={it.misses} busy={it.busy} done={it.done} wrong={!!it.wrong.code} />
                {it.wrong.code ? <Reason>{it.wrong.code}</Reason> : it.done ? <Enter as="pop"><View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.tight }}><Glyph name="check" size="sm" color={t.color.positive} /><Words tone="positive">{mode === 'up' ? 'Your account is ready' : 'You are signed in'}</Words></View></Enter> : null}
              </View>
              <Button size="lg" fullWidth label={words(mode)} loading={it.busy} onPress={() => void it.check()} />
              {it.wait ? <Text kind="small" tone="muted" numeric>Send a new code in {it.wait} s</Text> : <Button variant="quiet" size="sm" label="Send a new code" onPress={() => void it.again()} />}
            </View>
          </Slide>
        )}
      </Layout.Provider>
    </View>
  );
}
