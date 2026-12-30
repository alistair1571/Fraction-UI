import { createContext } from 'react';

/** What a password manager is told about the fields inside, when a form knows better than the type does. */
export const Fill = createContext<string | undefined>(undefined);
