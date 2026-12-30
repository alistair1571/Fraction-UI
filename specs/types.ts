export interface Prop { name: string; type: string; required?: boolean; default?: string; note: string }
export interface Example { title: string; code: string }

/** What happens when there is nothing yet, nothing at all, or it went wrong. state: it is built in, under this name in states. page: whoever builds the page does this. never: it cannot happen here, and why. */
export type Need = { state: string } | { page: string } | { never: string };

export interface Spec {
  name: string;
  /** spec: agreed on paper. built: code exists. stable: used in a real project. */
  status: 'spec' | 'built' | 'stable';
  purpose: string;
  useWhen: string[];
  avoidWhen: { when: string; use: string }[];
  variants: { name: string; use: string }[];
  states: { name: string; behaviour: string }[];
  /** The three states every screen needs, and who draws them here. */
  required: { loading: Need; empty: Need; error: Need };
  /** What each key does, or why there are none. */
  keyboard: { keys: string[]; does: string }[] | string;
  props: Prop[];
  /** For something that is called, not drawn: the function that is exported in place of the name. */
  hook?: string;
  /** Other functions exported from the same file, such as a hook that goes with it. */
  also?: string[];
  /** There is no React Native version, because an app has no such thing. */
  webOnly?: true;
  /** Helper components exported from the same file. */
  parts?: { name: string; purpose: string; props: Prop[] }[];
  tokens: string[];
  /** The one correct example every agent sees. */
  usage: string;
  examples: Example[];
  /** The mistake agents make most often with this component. */
  wrong: { code: string; why: string; instead: string };
  accessibility: string[];
  motion: string[];
  responsive: string[];
  performance: string[];
  notesForAI: string[];
}
