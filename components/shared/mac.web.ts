import { useSyncExternalStore } from 'react';

const never = () => () => {};
const onMac = () => /Mac|iPhone|iPad/.test(navigator.userAgent);
/** Whether the keyboard has a Command key. The server cannot know the computer, so it says no and a Mac corrects it. */
export const useMac = () => useSyncExternalStore(never, onMac, () => false);
