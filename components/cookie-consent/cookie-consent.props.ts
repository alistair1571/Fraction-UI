export interface CookieConsentProps {
  open: boolean;
  kinds: { id: string; label: string; detail: string }[];
  onChoose: (allowed: string[]) => void;
  policyHref: string;
  allowed?: string[];
  text?: string;
}
export const plainText = 'We would like to use cookies that the site can work without. You choose.';
