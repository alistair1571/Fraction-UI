import { createContext } from 'react';

/** True inside a Tooltip, so an IconButton leaves out the browser's own. */
export const Tipped = createContext(false);

/** True where the words can be seen already, so a Tooltip has nothing to add. */
export const Untipped = createContext(false);
