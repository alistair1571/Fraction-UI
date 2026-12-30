'use client';
import { createContext, useContext, useMemo, useState, type MouseEvent, type ReactNode } from 'react';

const Navigate = createContext<((href: string) => void) | undefined>(undefined);

/** The one place above the page, which Toast uses. offset is the height of a bar at the bottom of the window. */
export const Above = createContext<{ show: (what: ReactNode) => void; offset: number } | null>(null);

/**
 * Optional on web, unless you use Toast. Pass your router's push function, and links inside the product stop reloading the page.
 * toastOffset is the height in pixels of a tab bar at the bottom, if there is one.
 * The theme comes from data-theme on the html element.
 */
export function DesignSystem({ navigate, toastOffset = 0, children }: { navigate?: (href: string) => void; toastOffset?: number; children: ReactNode }) {
  const [what, show] = useState<ReactNode>(null);
  const above = useMemo(() => ({ show, offset: toastOffset }), [toastOffset]);
  return <Navigate.Provider value={navigate}><Above.Provider value={above}>{children}{what}</Above.Provider></Navigate.Provider>;
}

/** The router's own, if there is one. */
export const useRouter = () => useContext(Navigate);

/** Goes to an address from code, for lists where focus stays in a field and no link can be pressed. */
export function useGo() {
  const navigate = useContext(Navigate);
  return (href: string) => { if (navigate && href.startsWith('/') && !href.startsWith('//')) navigate(href); else window.location.assign(href); };
}

/** A real address, so open in new tab and copy link keep working. A plain click goes through the router. */
export function useAnchor(href: string) {
  const navigate = useContext(Navigate);
  return {
    href,
    onClick: (e: MouseEvent<HTMLAnchorElement>) => {
      const plain = e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
      if (!navigate || !plain || e.defaultPrevented || !href.startsWith('/') || href.startsWith('//')) return;
      e.preventDefault();
      navigate(href);
    },
  };
}
