/** A file or picture that someone chose. On web it has the file itself. On a phone it has the address of a copy the app may read. */
export interface PickedFile { name: string; size?: number; type?: string; file?: Blob; uri?: string; width?: number; height?: number }
/** What the app gives DesignSystem on React Native, which cannot open files by itself. Nothing chosen gives an empty list. */
export type Pick = (what: { kind: 'files' | 'picture'; accept?: string[]; several?: boolean; /** Crop a picture to a square. */ square?: boolean }) => Promise<PickedFile[]>;
