export interface KbdProps {
  keys: string;
}

/** On a Mac, elsewhere, and as it is read aloud on each. */
const names: Record<string, [mac: string, other: string, macWord?: string, otherWord?: string]> = {
  mod: ['⌘', 'Ctrl', 'Command', 'Control'], ctrl: ['⌃', 'Ctrl', 'Control', 'Control'], alt: ['⌥', 'Alt', 'Option', 'Alt'], shift: ['⇧', 'Shift', 'Shift', 'Shift'],
  enter: ['↵', 'Enter', 'Return', 'Enter'], backspace: ['⌫', 'Backspace', 'Delete', 'Backspace'], esc: ['Esc', 'Esc', 'Escape', 'Escape'], tab: ['Tab', 'Tab'], space: ['Space', 'Space'],
  up: ['↑', '↑', 'Up arrow', 'Up arrow'], down: ['↓', '↓', 'Down arrow', 'Down arrow'], left: ['←', '←', 'Left arrow', 'Left arrow'], right: ['→', '→', 'Right arrow', 'Right arrow'],
};
/** Turns mod+k, or g o, into what to draw and what to say. */
export function read(keys: string, mac: boolean) {
  const turns = keys.trim().split(/\s+/).map((turn) => turn.split(/\+(?=.)/).map((key) => {
    const known = names[key.toLowerCase()];
    const face = known ? known[mac ? 0 : 1] : key.length === 1 ? key.toUpperCase() : key;
    return { face, word: known?.[mac ? 2 : 3] ?? face };
  }));
  return { turns: turns.map((t) => t.map((k) => k.face)), words: turns.map((t) => t.map((k) => k.word).join(' ')).join(' then ') };
}
