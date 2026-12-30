import { useEffect, useState } from 'react';

export interface Given { emoji: string; names: string[]; mine?: boolean }
export interface ReactionsProps {
  about: string;
  given: Given[];
  onReact?: (emoji: string) => void | Promise<boolean | void>;
  quick?: string[];
  only?: boolean;
}
export const six = ['👍', '❤️', '😂', '🎉', '👀', '✅'];
const names: Record<string, string> = { '👍': 'Thumbs up', '👎': 'Thumbs down', '❤': 'Heart', '😂': 'Laughing', '🎉': 'Party', '👀': 'Eyes', '✅': 'Done', '🙏': 'Thank you', '👏': 'Clapping', '🔥': 'Fire', '😮': 'Surprised', '😢': 'Sad', '😄': 'Smiling', '🙌': 'Raised hands', '💯': 'A hundred', '🚀': 'Rocket', '❌': 'Cross', '👋': 'Waving' };
/** Its name, for the ones people use most. Others are read by the screen reader itself. */
export const nameOf = (emoji: string) => names[emoji.replace(/[\u{1f3fb}-\u{1f3ff}\ufe0f]/gu, '')] ?? emoji;
export const how = (g: Given) => g.names.length + (g.mine ? 1 : 0);
/** Asha, Tom and you. */
export function who(g: Given): string {
  const all = [...g.names, ...(g.mine ? [g.names.length ? 'you' : 'You'] : [])];
  return all.length > 1 ? `${all.slice(0, -1).join(', ')} and ${all.at(-1)}` : all[0] ?? '';
}
/** Shows what someone pressed at once, and goes back if it could not be saved. */
export function useGiven(given: Given[], onReact: ReactionsProps['onReact']) {
  const [over, setOver] = useState<Record<string, boolean>>({});
  // What the app says now is the truth again.
  const said = JSON.stringify(given.map((g) => [g.emoji, g.names.length, !!g.mine]));
  useEffect(() => setOver({}), [said]);
  const mine = (emoji: string) => over[emoji] ?? !!given.find((g) => g.emoji === emoji)?.mine;
  const shown = [...given.map((g) => ({ ...g, mine: mine(g.emoji) })), ...Object.keys(over).filter((e) => over[e] && !given.some((g) => g.emoji === e)).map((emoji) => ({ emoji, names: [], mine: true }))].filter((g) => how(g) > 0);
  const react = (emoji: string) => {
    setOver((was) => ({ ...was, [emoji]: !mine(emoji) }));
    const back = () => setOver(({ [emoji]: _, ...rest }) => rest);
    Promise.resolve(onReact?.(emoji)).then((ok) => { if (ok === false) back(); }, back);
  };
  return [shown, react] as const;
}
