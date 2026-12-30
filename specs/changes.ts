import type { Prop } from './types.ts';

/** A proposed change to something already built. Its spec changes with its code, once agreed, and the entry is then deleted. */
export interface Change { name: string; to: string; purpose: string; props: Prop[]; replaces?: string[]; states: { name: string; behaviour: string }[]; motion?: string[]; usage: string; notesForAI: string[] }

export const changes: Change[] = [];
