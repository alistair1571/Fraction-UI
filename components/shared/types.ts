// Names from tokens/contract.ts, repeated here so copied components stand alone. A test keeps the two in step.
export type TextKind = 'display' | 'figure' | 'figureLg' | 'figureXl' | 'title' | 'subtitle' | 'heading' | 'section' | 'lead' | 'body' | 'small' | 'strong' | 'caption' | 'micro';
export type Tone = 'default' | 'muted' | 'positive' | 'negative' | 'caution' | 'onAction';
export type Gap = 'pair' | 'tight' | 'related' | 'group' | 'block' | 'section' | 'page';
export type Size = 'sm' | 'md' | 'lg';

/** One of: does something, or goes somewhere. Never both. */
export type Press = { onPress: () => void; href?: never } | { href: string; onPress?: never };
export type MaybePress = Press | { onPress?: undefined; href?: undefined };
/** One thing to do, drawn as a Button by the component that takes it. */
export type Action = { label: string } & Press;
