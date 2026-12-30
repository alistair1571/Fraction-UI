import { coreNames } from '../specs/map.ts';
import { spaced } from './files.ts';

/** Component names inside sentences, spaced for reading. Tags such as <ListRow> are code, so they stay joined. */
const joined = new RegExp(`(?<![<\\/\\w])(${coreNames.filter((n) => spaced(n) !== n).join('|')})(?=s?\\b)`, 'g');
export const say = (text: string) => text.replace(joined, spaced);
