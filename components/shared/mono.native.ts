import { Platform, type TextStyle } from 'react-native';

/** Code. Every letter is as wide as the next, in the face the phone already has. */
export const mono: TextStyle = { fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }) as string };
