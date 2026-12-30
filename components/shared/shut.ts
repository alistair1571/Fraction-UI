import { createContext } from 'react';

/** Closes the panel this is in, for something whose answer is one press, such as an emoji. Outside a panel it does nothing. */
export const Shut = createContext<() => void>(() => {});
