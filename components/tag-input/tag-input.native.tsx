import { useContext, useRef, useState, type ComponentRef } from 'react';
import { Animated, TextInput, View } from 'react-native';
import { FieldContext } from '../form-field/field-context';
import { Box, Typed } from '../shared/box.native';
import { ease, useSay, useShake } from '../shared/motion.native';
import { Reason, Words } from '../shared/options.native';
import { useTokens } from '../shared/provider.native';
import { Tags } from '../shared/tags.native';
import type { TagInputProps } from './tag-input.props';
import { useTags } from './use-tags';

export function TagInput(props: TagInputProps) {
  const { value, type = 'text', max, label, placeholder = 'Press Next after each', disabled } = props;
  const t = useTokens();
  const field = useContext(FieldContext);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const tags = useTags(props);
  const [x, shake] = useShake();
  useSay(tags.said);
  if (!field && !label) console.error('TagInput needs a FormField around it, or a label.');
  // It is there already, so nothing is added and the field says no.
  const add = (text: string) => { ease(t); if (tags.add(text)) shake(); };
  return (
    <View style={{ gap: t.space.tight }}>
      <Animated.View style={{ transform: [{ translateX: x }] }}>
        <Box wrap={value.length > 0} lit={focused} wrong={!!tags.problem} off={disabled} onPress={() => input.current?.focus()}>
          <Tags tags={value.map((v) => ({ value: v, label: v, wrong: tags.wrong(v) }))} lit={tags.lit} disabled={disabled} onRemove={tags.remove} onCorrect={(v) => { tags.correct(v); input.current?.focus(); }} />
          <Typed
            inputRef={input}
            label={field?.label ?? label ?? ''}
            off={disabled}
            value={tags.text}
            placeholder={value.length ? '' : placeholder}
            returnKeyType="next"
            submitBehavior="submit"
            {...(type === 'email' ? { keyboardType: 'email-address', autoCapitalize: 'none', spellCheck: false } : {})}
            onChangeText={(text) => { if (/[,;\n\t]/.test(text)) ease(t); if (tags.type(text)) shake(); }}
            onSubmitEditing={() => { if (tags.text.trim()) add(tags.text); else input.current?.blur(); }}
            onKeyPress={(e) => { if (e.nativeEvent.key === 'Backspace') { if (tags.lit) ease(t); tags.back(); } }}
            onFocus={() => setFocused(true)}
            onBlur={() => { setFocused(false); if (tags.text.trim()) add(tags.text); }}
            style={{ minWidth: t.target * 2, minHeight: t.size.controlSm, paddingVertical: 0, ...(value.length ? { paddingHorizontal: t.space.tight } : {}) }}
          />
        </Box>
      </Animated.View>
      {tags.problem ? <Reason>{tags.problem}</Reason> : tags.full ? <Words>{`That is all ${max}. Remove one to add another`}</Words> : null}
    </View>
  );
}
